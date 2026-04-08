import { NODE_ENV, REQUEST_ID_HEADER } from '#config'

import { AppError, ERROR_CODES, HttpError, normalizeError } from '#core/errors/index.js'

import { mapAppErrorToHttp } from '#core/http/error-mapper.js'

/**
 * Express middleware for unmatched routes.
 *
 * Instead of sending the response directly, it forwards a typed HttpError
 * so all error responses go through the same `errorHandler` formatting path.
 */
export function routeNotFoundHandler(req, res, next) {
  void res
  next(HttpError.notFound(ERROR_CODES.HTTP.ROUTE_NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`))
}

/**
 * Global Express error middleware.
 *
 * Normalization flow:
 * 1) CORS-origin errors are mapped to a stable 403 payload.
 * 2) AppError (domain-level) is converted to HttpError.
 * 3) Infrastructure/runtime errors are normalized when possible.
 * 4) Response is emitted using a consistent JSON shape.
 *
 * Logging policy:
 * - 5xx errors are logged (structured logger if available)
 * - 4xx errors are not logged as server failures
 */
export function errorHandler(err, req, res, next) {
  void next
  const requestIdHeaderLower = String(REQUEST_ID_HEADER).toLowerCase()

  // Prefer request correlation id attached by logger middleware,
  // fallback to header value when available.
  const requestId = req.id || req.headers?.[requestIdHeaderLower] || null

  // CORS middleware throws plain Error; normalize to API-level contract.
  if (err?.message?.startsWith('CORS:')) {
    return res.status(403).json({
      ok: false,
      error: {
        statusCode: 403,
        name: 'Forbidden',
        message: 'Origin not allowed by CORS policy',
        code: ERROR_CODES.HTTP.CORS_ORIGIN_NOT_ALLOWED,
        ...(requestId ? { requestId } : {}),
      },
    })
  }

  // AppError is transport-agnostic: map it to HTTP semantics first.
  if (err instanceof AppError) {
    err = mapAppErrorToHttp(err)
  }

  // Normalize common library/infrastructure errors to HttpError when possible.
  const normalized = normalizeError(err)

  // Resolve status with defensive fallbacks.
  const statusCode =
    (normalized instanceof HttpError && normalized.statusCode) || normalized?.statusCode || normalized?.status || 500

  const errorName = normalized?.name || 'Error'
  const errorCode = normalized?.code || ERROR_CODES.COMMON.INTERNAL_ERROR

  // Log only server-side failures.
  if (statusCode >= 500) {
    if (req.log?.error) {
      req.log.error({ err: normalized, requestId }, 'Unhandled error')
    } else {
      console.error('errorHandler', normalized)
    }
  }

  res.status(statusCode).json({
    ok: false,
    error: {
      statusCode,
      name: errorName,
      message: normalized?.message || 'Internal Server Error',
      code: errorCode,
      ...(normalized?.details ? { details: normalized.details } : {}),
      ...(requestId ? { requestId } : {}),
      // Stack is included only outside production.
      ...(NODE_ENV !== 'production' && normalized?.stack ? { stack: normalized.stack } : {}),
    },
  })
}
