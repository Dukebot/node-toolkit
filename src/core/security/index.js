import {
  CORS_ALLOWED_HEADERS,
  CORS_CREDENTIALS,
  CORS_EXPOSED_HEADERS,
  CORS_MAX_AGE,
  CORS_METHODS,
  CORS_ORIGINS,
  
  RL_AUTH_MAX,
  RL_AUTH_WINDOW_MS,
  RL_GLOBAL_MAX,
  RL_GLOBAL_WINDOW_MS,
} from '#config'

import { createCors } from './cors.js'
import { createRateLimiter } from './rate-limit.js'

/**
 * Global CORS middleware set built from application config.
 */
export const corsSecurity = createCors({
  origins: CORS_ORIGINS || '*',
  credentials: String(CORS_CREDENTIALS || 'false').toLowerCase() === 'true',
  methods: CORS_METHODS || 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  allowedHeaders: CORS_ALLOWED_HEADERS || 'Authorization,Content-Type,Accept,Origin,X-Requested-With',
  exposedHeaders: CORS_EXPOSED_HEADERS || 'Content-Length,Content-Range',
  maxAge: Number(CORS_MAX_AGE || 600),
})

/**
 * Global rate limit middleware set built from application config.
 */
const globalLimiter = createRateLimiter({
  windowMs: Number(RL_GLOBAL_WINDOW_MS),
  max: Number(RL_GLOBAL_MAX),
})

const authLimiter = createRateLimiter({
  windowMs: Number(RL_AUTH_WINDOW_MS),
  max: Number(RL_AUTH_MAX),
})

export const rateLimitSecurity = { globalLimiter, authLimiter }

export default {
  cors: corsSecurity,
  rateLimit: rateLimitSecurity,
}
