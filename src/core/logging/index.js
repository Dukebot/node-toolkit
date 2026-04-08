import { LOG_LEVEL, NODE_ENV, REQUEST_ID_HEADER } from '#config'

import { createHttpLogger } from './http-logger.js'
import { createLogger, createModuleLogger } from './logger.js'

/**
 * Global logging context for app wiring.
 *
 * Mirrors core/mail composition pattern:
 * - read config once
 * - build shared dependencies
 * - expose ready-to-use instances/factories
 */
export const logger = createLogger({
  env: NODE_ENV,
  level: LOG_LEVEL,
})

export const httpLogger = createHttpLogger(logger, {
  requestIdHeader: REQUEST_ID_HEADER,
})

export const createScopedLogger = (moduleName) => createModuleLogger(logger, moduleName)

/**
 * Logging module public API.
 *
 * Composition pattern:
 * - createLogger: base app logger
 * - createModuleLogger: scoped child logger
 * - createHttpLogger: HTTP middleware logger
 */
export { createHttpLogger, createLogger, createModuleLogger }
export default {
  createHttpLogger,
  createLogger,
  createModuleLogger,
  createScopedLogger,
  httpLogger,
  logger,
}
