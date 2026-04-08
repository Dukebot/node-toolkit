import { ERROR_CODES } from './codes.js'

/**
 * Domain/application-level error (transport-agnostic).
 *
 * Use this in services/use-cases for business/application failures without
 * coupling to HTTP concerns.
 */
export class AppError extends Error {
  constructor(code = ERROR_CODES.APP.APP_ERROR, message = 'Application error', details, options = {}) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.details = details
    this.severity = options.severity || 'error'
    this.retryable = Boolean(options.retryable)
  }
}

export default AppError
