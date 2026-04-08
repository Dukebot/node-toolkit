import {
  APP_BASE_URL,
  AUTH_LOGIN_LOCK_WINDOW_MINUTES,
  AUTH_LOGIN_MAX_ATTEMPTS,
  AUTH_MAX_ACTIVE_SESSIONS,
  AUTH_SECRET,
  EMAIL_VERIFY_TOKEN_TTL_MS,
  PASSWORD_SALT_ROUNDS,
  REFRESH_EXPIRES_IN,
  REFRESH_SECRET,
  SESSION_COOKIE_DOMAIN,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_SAME_SITE,
  SESSION_COOKIE_SECURE,
  TOKEN_EXPIRES_IN,
} from '#config'

import { mailer as coreMailer } from '#infra/mail/index.js'

import { Cookie } from './utils/cookies.js'
import { Jwt } from './utils/jwt.js'

/**
 * Auth module context.
 *
 * Centralizes module-level dependencies that may be shared
 * across services/controllers/middlewares.
 */
export const cookie = new Cookie({
  sessionCookieName: SESSION_COOKIE_NAME,
  sessionCookieSecure: SESSION_COOKIE_SECURE,
  sessionCookieSameSite: SESSION_COOKIE_SAME_SITE,
  sessionCookieDomain: SESSION_COOKIE_DOMAIN,
})

/**
 * Mail transport dependency used by auth flows.
 * If needed for tests/integration, this can be swapped in one place.
 */
export const mailer = coreMailer

/**
 * Re-exported auth config values.
 *
 * Auth files should consume config through this context module
 * instead of importing `#config` directly.
 */
export {
  APP_BASE_URL,
  AUTH_LOGIN_LOCK_WINDOW_MINUTES,
  AUTH_LOGIN_MAX_ATTEMPTS,
  AUTH_MAX_ACTIVE_SESSIONS,
  AUTH_SECRET,
  EMAIL_VERIFY_TOKEN_TTL_MS,
  PASSWORD_SALT_ROUNDS,
  REFRESH_EXPIRES_IN,
  REFRESH_SECRET,
  TOKEN_EXPIRES_IN,
}

/**
 * Jwt dependency factory for auth module.
 */
export const createJwt = (cfg = {}) => new Jwt({
  authSecret: AUTH_SECRET,
  refreshSecret: REFRESH_SECRET,
  accessExpiresIn: TOKEN_EXPIRES_IN,
  refreshExpiresIn: REFRESH_EXPIRES_IN,
  ...cfg,
})

export default {
  APP_BASE_URL,
  AUTH_LOGIN_LOCK_WINDOW_MINUTES,
  AUTH_LOGIN_MAX_ATTEMPTS,
  AUTH_MAX_ACTIVE_SESSIONS,
  AUTH_SECRET,
  EMAIL_VERIFY_TOKEN_TTL_MS,
  PASSWORD_SALT_ROUNDS,
  REFRESH_EXPIRES_IN,
  REFRESH_SECRET,
  TOKEN_EXPIRES_IN,
  createJwt,
  cookie,
  mailer,
}
