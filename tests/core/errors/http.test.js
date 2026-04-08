import { describe, expect, it } from 'vitest'

import { ERROR_CODES, HttpError, normalizeError } from '#core/errors/index.js'

describe('HttpError', () => {
  it('creates badRequest with code-first signature', () => {
    const err = HttpError.badRequest(
      ERROR_CODES.COMMON.VALIDATION_FAILED,
      'Validation failed',
      [{ path: 'email', message: 'Required' }]
    )

    expect(err).toBeInstanceOf(HttpError)
    expect(err.statusCode).toBe(400)
    expect(err.code).toBe(ERROR_CODES.COMMON.VALIDATION_FAILED)
    expect(err.message).toBe('Validation failed')
    expect(err.details).toEqual([{ path: 'email', message: 'Required' }])
  })

  it('creates unauthorized with code-first signature', () => {
    const err = HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_CREDENTIALS, 'Invalid credentials')

    expect(err.statusCode).toBe(401)
    expect(err.code).toBe(ERROR_CODES.AUTH.INVALID_CREDENTIALS)
  })
})

describe('normalizeError', () => {
  it('returns same instance when already HttpError', () => {
    const source = HttpError.forbidden(ERROR_CODES.AUTH.INSUFFICIENT_PERMISSIONS, 'Insufficient permissions')
    const normalized = normalizeError(source)

    expect(normalized).toBe(source)
  })

  it('normalizes malformed json parser error', () => {
    const normalized = normalizeError({ type: 'entity.parse.failed' })

    expect(normalized).toBeInstanceOf(HttpError)
    expect(normalized.statusCode).toBe(400)
    expect(normalized.code).toBe(ERROR_CODES.HTTP.MALFORMED_JSON_BODY)
  })
})
