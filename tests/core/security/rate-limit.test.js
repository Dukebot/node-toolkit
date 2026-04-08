import { describe, expect, it, vi } from 'vitest'

const { rateLimitMock, ipKeyGeneratorMock } = vi.hoisted(() => ({
  rateLimitMock: vi.fn(opts => opts),
  ipKeyGeneratorMock: vi.fn(ip => `key:${ip}`),
}))

vi.mock('express-rate-limit', () => ({
  default: rateLimitMock,
  ipKeyGenerator: ipKeyGeneratorMock,
}))

import { createRateLimit } from '#core/security/rate-limit.js'

describe('createRateLimit', () => {
  it('builds global/auth limiters with configured limits', () => {
    const { globalLimiter, authLimiter } = createRateLimit({
      globalWindowMs: 1000,
      globalMax: 10,
      authWindowMs: 2000,
      authMax: 3,
    })

    expect(rateLimitMock).toHaveBeenCalledTimes(2)
    expect(globalLimiter.windowMs).toBe(1000)
    expect(globalLimiter.max).toBe(10)
    expect(authLimiter.windowMs).toBe(2000)
    expect(authLimiter.max).toBe(3)
  })

  it('uses forwarded ip for key generation when header is present', () => {
    const { globalLimiter } = createRateLimit()
    const key = globalLimiter.keyGenerator({
      headers: { 'x-forwarded-for': '10.0.0.1, 10.0.0.2' },
      ip: '127.0.0.1',
    })

    expect(ipKeyGeneratorMock).toHaveBeenCalledWith('10.0.0.1')
    expect(key).toBe('key:10.0.0.1')
  })

  it('returns standardized 429 payload', () => {
    const { authLimiter } = createRateLimit()
    const status = vi.fn().mockReturnThis()
    const json = vi.fn()
    const res = { status, json }

    authLimiter.handler({}, res)

    expect(status).toHaveBeenCalledWith(429)
    expect(json).toHaveBeenCalledWith({
      statusCode: 429,
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again later.',
    })
  })
})
