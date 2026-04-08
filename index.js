import { PORT, SHUTDOWN_TIMEOUT_MS, validateConfig } from './src/config/index.js'
import { createScopedLogger } from './src/core/logging/index.js'
import { dbConnection } from './src/infra/database/index.js'
import app from './src/app/index.js'

/**
 * Application bootstrap entrypoint.
 *
 * Responsibilities:
 * 1) Validate runtime configuration
 * 2) Initialize logging
 * 3) Connect to database before serving traffic
 * 4) Register graceful shutdown handlers
 * 5) Start HTTP server
 */

// Fail fast on invalid/missing env configuration.
validateConfig()

// Root logger + module-scoped logger for bootstrap lifecycle messages.
const bootstrapLogger = createScopedLogger('bootstrap')
const dbLogger = createScopedLogger('database')

let server
let isShuttingDown = false

async function closeHttpServer() {
  if (!server) return

  await new Promise((resolve, reject) => {
    server.close(err => (err ? reject(err) : resolve()))
  })
}

async function shutdown(signal, { exitCode = 0 } = {}) {
  if (isShuttingDown) return
  isShuttingDown = true

  bootstrapLogger.info({ signal, timeoutMs: SHUTDOWN_TIMEOUT_MS }, 'Graceful shutdown started')

  const timeout = setTimeout(() => {
    bootstrapLogger.error({ signal, timeoutMs: SHUTDOWN_TIMEOUT_MS }, 'Graceful shutdown timeout reached; forcing exit')
    process.exit(1)
  }, SHUTDOWN_TIMEOUT_MS)

  try {
    await closeHttpServer()
    bootstrapLogger.info({ signal }, 'HTTP server closed')

    await dbConnection.disconnect()
    bootstrapLogger.info({ signal }, 'Database disconnected gracefully')

    clearTimeout(timeout)
    process.exit(exitCode)
  } catch (error) {
    clearTimeout(timeout)
    bootstrapLogger.error({ err: error, signal }, 'Error during graceful shutdown')
    process.exit(1)
  }
}

// Connect to DB before opening the HTTP port.
// If DB is unavailable, process exits so orchestration can restart it.
try {
  await dbConnection.connect({ logger: dbLogger })
  bootstrapLogger.info('Connected to MongoDB (via infra/database/connection)')
} catch (error) {
  bootstrapLogger.error({ err: error }, 'Database connection failed at bootstrap')
  process.exit(1)
}

// Crash-safety: log and begin shutdown on fatal runtime errors.
process.on('unhandledRejection', reason => {
  bootstrapLogger.error({ err: reason }, 'Unhandled promise rejection')
  shutdown('unhandledRejection', { exitCode: 1 })
})

process.on('uncaughtException', error => {
  bootstrapLogger.error({ err: error }, 'Uncaught exception')
  shutdown('uncaughtException', { exitCode: 1 })
})

// Graceful shutdown on OS termination signals.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    shutdown(signal)
  })
}

// Start serving requests only after successful bootstrap.
server = app.listen(PORT, () => {
  bootstrapLogger.info({ port: PORT }, 'Server listening')
})

// Keep idle connections bounded to reduce long hang on shutdown.
server.keepAliveTimeout = 5000
server.headersTimeout = 6000
