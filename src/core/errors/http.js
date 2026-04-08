import { ERROR_CODES } from './codes.js'

/**
 * Base application error for HTTP flows.
 *
 * Constructor accepts an options object to avoid parameter-order issues.
 *
 * - code: stable machine-friendly slug for i18n and frontend mapping
 * - statusCode: HTTP status to return
 * - message: safe message for clients
 * - details: optional structured validation/diagnostic metadata
 */
export class HttpError extends Error {
  constructor({ code, statusCode, message, details } = {}) {
    super(message)
    this.name = 'HttpError'
    this.code = code
    this.statusCode = statusCode
    this.details = details
  }

  /** 400 Bad Request factory. Signature: (code, message, details). */
  static badRequest(code = ERROR_CODES.COMMON.BAD_REQUEST, message = 'Bad Request', details) {
    return new HttpError({ code, statusCode: 400, message, details })
  }

  /** 401 Unauthorized factory. Signature: (code, message). */
  static unauthorized(code = ERROR_CODES.COMMON.UNAUTHORIZED, message = 'Unauthorized') {
    return new HttpError({ code, statusCode: 401, message })
  }

  /** 403 Forbidden factory. Signature: (code, message). */
  static forbidden(code = ERROR_CODES.COMMON.FORBIDDEN, message = 'Forbidden') {
    return new HttpError({ code, statusCode: 403, message })
  }

  /** 404 Not Found factory. Signature: (code, message). */
  static notFound(code = ERROR_CODES.COMMON.NOT_FOUND, message = 'Not Found') {
    return new HttpError({ code, statusCode: 404, message })
  }

  /** 409 Conflict factory. Signature: (code, message). */
  static conflict(code = ERROR_CODES.COMMON.CONFLICT, message = 'Conflict') {
    return new HttpError({ code, statusCode: 409, message })
  }
}

/**
 * Normalizes infrastructure/library errors into HttpError,
 * so HTTP responses keep a consistent shape.
 */
export function normalizeError(err) {
  if (err instanceof HttpError) return err

  if (err?.type === 'entity.parse.failed') {
    return new HttpError({
      code: ERROR_CODES.HTTP.MALFORMED_JSON_BODY,
      statusCode: 400,
      message: 'Malformed JSON body',
    })
  }

  if (err?.name === 'ValidationError' && err?.errors) {
    const details = Object.values(err.errors).map(e => ({
      path: e.path,
      message: e.message,
    }))
    return new HttpError({
      code: ERROR_CODES.COMMON.VALIDATION_FAILED,
      statusCode: 400,
      message: 'Validation failed',
      details,
    })
  }

  if (err?.name === 'CastError') {
    return new HttpError({
      code: ERROR_CODES.HTTP.INVALID_PARAMETER_VALUE,
      statusCode: 400,
      message: 'Invalid parameter value',
    })
  }

  if (err?.code === 11000) {
    return new HttpError({
      code: ERROR_CODES.HTTP.DUPLICATE_RESOURCE,
      statusCode: 409,
      message: 'Duplicate resource',
    })
  }

  if (err?.name === 'TokenExpiredError' || err?.name === 'JsonWebTokenError') {
    return new HttpError({
      code: ERROR_CODES.HTTP.INVALID_OR_EXPIRED_TOKEN,
      statusCode: 401,
      message: 'Invalid or expired token',
    })
  }

  return err
}
