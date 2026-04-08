const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

// Auth (JWT)
export const AUTH_SECRET = process.env.AUTH_SECRET ?? ''
export const REFRESH_SECRET = process.env.REFRESH_SECRET ?? ''
export const TOKEN_EXPIRES_IN = process.env.TOKEN_EXPIRES_IN ?? '15m'
export const REFRESH_EXPIRES_IN = process.env.REFRESH_EXPIRES_IN ?? '30d'
export const PASSWORD_SALT_ROUNDS = toNumber(process.env.PASSWORD_SALT_ROUNDS, 10)
export const AUTH_MAX_ACTIVE_SESSIONS = toNumber(process.env.AUTH_MAX_ACTIVE_SESSIONS, 5)
export const AUTH_LOGIN_MAX_ATTEMPTS = toNumber(process.env.AUTH_LOGIN_MAX_ATTEMPTS, 5)
export const AUTH_LOGIN_LOCK_WINDOW_MINUTES = toNumber(process.env.AUTH_LOGIN_LOCK_WINDOW_MINUTES, 15)
export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? 'sid'
export const SESSION_COOKIE_SECURE = (process.env.SESSION_COOKIE_SECURE ?? 'false').toLowerCase() === 'true'
export const SESSION_COOKIE_SAME_SITE = process.env.SESSION_COOKIE_SAME_SITE ?? 'lax'
export const SESSION_COOKIE_DOMAIN = process.env.SESSION_COOKIE_DOMAIN ?? ''
