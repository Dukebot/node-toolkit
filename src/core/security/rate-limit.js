import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

/**
 * Shared key generator to keep per-client throttling stable.
 */
const keyByIp = (req) => {
  const fwd = req.headers['x-forwarded-for']
  if (fwd) return ipKeyGenerator(String(fwd).split(',')[0].trim())
  return ipKeyGenerator(req.ip)
}

/**
 * Centralized 429 response for all limiters in this module.
 */
const handler429 = (_req, res) => {
  res.status(429).json({
    statusCode: 429,
    error: 'Too Many Requests',
    message: 'Rate limit exceeded. Please try again later.',
  })
}

/**
 * Builder for a single rate-limit middleware.
 *
 * @param {Object} [options]
 * @param {number|string} [options.windowMs=60000]
 * @param {number|string} [options.max=300]
 */
export function createRateLimiter({ windowMs = 60000, max = 300 } = {}) {
  return rateLimit({
    windowMs: Number(windowMs),
    max: Number(max),
    standardHeaders: true,
    legacyHeaders: false,
    handler: handler429,
    keyGenerator: keyByIp,
  })
}

/**
 * Backward-compatible helper that builds the common global/auth pair.
 */
export function createRateLimit({
  globalWindowMs = 60000,
  globalMax = 300,
  authWindowMs = 60000,
  authMax = 30,
} = {}) {
  return {
    globalLimiter: createRateLimiter({ windowMs: globalWindowMs, max: globalMax }),
    authLimiter: createRateLimiter({ windowMs: authWindowMs, max: authMax }),
  }
}