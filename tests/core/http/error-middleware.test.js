import { describe, expect, it, vi } from 'vitest'

import { AppError, ERROR_CODES, HttpError } from '#core/errors/index.js'
import { errorHandler, routeNotFoundHandler } from '#core/http/middlewares/error.js'

function createResMock() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  }
}

describe('routeNotFoundHandler', () => {
  it('forwards HttpError.notFound to next()', () => {
    const req = { method: 'GET', originalUrl: '/missing' }
    const next = vi.fn()

    routeNotFoundHandler(req, {}, next)

    const err = next.mock.calls[0][0]
    expect(err).toBeInstanceOf(HttpError)
    expect(err.statusCode).toBe(404)
    expect(err.code).toBe(ERROR_CODES.HTTP.ROUTE_NOT_FOUND)
  })
})

describe('errorHandler', () => {
  it('maps CORS-prefixed errors to 403 payload', () => {
    const req = { headers: {}, id: 'r-1' }
    const res = createResMock()

    errorHandler(new Error('CORS: Origin not allowed: http://evil.com'), req, res, vi.fn())

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        ok: false,
        error: expect.objectContaining({
          code: ERROR_CODES.HTTP.CORS_ORIGIN_NOT_ALLOWED,
          requestId: 'r-1',
        }),
      })
    )
  })

  it('maps AppError to http response', () => {
    const req = { headers: {}, log: { error: vi.fn() } }
    const res = createResMock()
    const err = new AppError(ERROR_CODES.APP.INVALID_STATE, 'Invalid state now')

    errorHandler(err, req, res, vi.fn())

    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        ok: false,
        error: expect.objectContaining({
          code: ERROR_CODES.APP.INVALID_STATE,
          statusCode: 409,
        }),
      })
    )
  })
})
