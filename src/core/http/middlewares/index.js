import * as errorMiddleware from './error.js'
import * as validateMiddleware from './validate.js'

/**
 * Barrel exports for HTTP middlewares.
 *
 * Keep all middleware imports in app modules pointing here,
 * so internal file moves/refactors don't leak into consumers.
 */
export { errorMiddleware, validateMiddleware }

export default {
  error: errorMiddleware,
  validate: validateMiddleware,
}
