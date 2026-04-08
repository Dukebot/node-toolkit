import pino from 'pino'

/**
 * Creates the base Pino logger instance for the application.
 *
 * @param {Object} [options]
 * @param {string} [options.env='development'] - Runtime environment.
 * @param {string} [options.level='info'] - Minimum log level.
 * @param {boolean} [options.pretty] - Force pretty output on/off.
 * @returns {import('pino').Logger}
 */
export function createLogger({ env = 'development', level = 'info', pretty } = {}) {
  // Pretty output is enabled by default in development.
  const isDev = env === 'development'
  const usePretty = pretty ?? isDev

  let transport
  if (usePretty) {
    // Human-friendly logs for local development.
    transport = {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'SYS:standard' },
    }
  }

  return pino({
    level,
    // Remove or mask sensitive values from logs.
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'req.body.password',
        'req.body.currentPassword',
        'req.body.newPassword',
        'req.body.refreshToken',
        'req.body.token',
      ],
      censor: '[REDACTED]',
    },
    transport,
    base: undefined,
  })
}

/**
 * Creates a child logger scoped to a module.
 *
 * @param {import('pino').Logger} logger
 * @param {string} moduleName
 * @returns {import('pino').Logger}
 */
export function createModuleLogger(logger, moduleName) {
  return logger.child({ module: moduleName })
}
