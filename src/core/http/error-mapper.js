import { AppError, ERROR_CODES, HttpError } from '#core/errors/index.js'

/**
 * Maps AppError codes to HTTP-level errors.
 *
 * If a code is unknown, fallback is 500/internal-app-error.
 */
export function mapAppErrorToHttp(err) {
  if (!(err instanceof AppError)) return err

  const mapping = {
    [ERROR_CODES.COMMON.VALIDATION_FAILED]: [400, 'Validation failed'],
    [ERROR_CODES.APP.INVALID_STATE]: [409, 'Invalid state for requested operation'],
    [ERROR_CODES.COMMON.RESOURCE_NOT_FOUND]: [404, 'Resource not found'],
    [ERROR_CODES.APP.UNAUTHORIZED_ACTION]: [403, 'Unauthorized action'],
    [ERROR_CODES.APP.UPSTREAM_UNAVAILABLE]: [503, 'Upstream service unavailable'],
  }

  const [statusCode, defaultMessage] = mapping[err.code] || [500, 'Internal application error']

  return new HttpError({
    code: mapping[err.code] ? err.code : ERROR_CODES.COMMON.INTERNAL_APP_ERROR,
    statusCode,
    message: err.message || defaultMessage,
    details: err.details,
  })
}

export default { mapAppErrorToHttp }
