export * from './app.js'
export * from './database.js'
export * from './auth.js'
export * from './security.js'
export * from './mail.js'
export * from './logging.js'
export * from './proxy.js'
export * from './cache.js'
export * from './storage.js'

import {
  AUTH_LOGIN_LOCK_WINDOW_MINUTES,
  AUTH_LOGIN_MAX_ATTEMPTS,
  AUTH_MAX_ACTIVE_SESSIONS,
  AUTH_SECRET,
  PASSWORD_SALT_ROUNDS,
  REFRESH_SECRET,
} from './auth.js'

import {
  DB_CONNECT_MAX_RETRIES,
  DB_CONNECT_RETRY_BACKOFF_FACTOR,
  DB_CONNECT_RETRY_INITIAL_DELAY_MS,
  DB_CONNECT_RETRY_MAX_DELAY_MS,
  MONGO_URI,
} from './database.js'

import { PORT } from './app.js'

export function validateConfig() {
  const errors = []

  if (!MONGO_URI) errors.push('MONGO_URI es obligatorio')
  if (!AUTH_SECRET) errors.push('AUTH_SECRET es obligatorio')
  if (!REFRESH_SECRET) errors.push('REFRESH_SECRET es obligatorio')

  if (!Number.isFinite(Number(PORT)) || Number(PORT) <= 0) {
    errors.push('PORT debe ser un número positivo')
  }

  if (!Number.isInteger(DB_CONNECT_MAX_RETRIES) || DB_CONNECT_MAX_RETRIES < 0) {
    errors.push('DB_CONNECT_MAX_RETRIES must be an integer >= 0')
  }

  if (!Number.isFinite(DB_CONNECT_RETRY_INITIAL_DELAY_MS) || DB_CONNECT_RETRY_INITIAL_DELAY_MS < 0) {
    errors.push('DB_CONNECT_RETRY_INITIAL_DELAY_MS must be a number >= 0')
  }

  if (!Number.isFinite(DB_CONNECT_RETRY_BACKOFF_FACTOR) || DB_CONNECT_RETRY_BACKOFF_FACTOR < 1) {
    errors.push('DB_CONNECT_RETRY_BACKOFF_FACTOR must be a number >= 1')
  }

  if (!Number.isFinite(DB_CONNECT_RETRY_MAX_DELAY_MS) || DB_CONNECT_RETRY_MAX_DELAY_MS < 0) {
    errors.push('DB_CONNECT_RETRY_MAX_DELAY_MS must be a number >= 0')
  }

  if (!Number.isInteger(PASSWORD_SALT_ROUNDS) || PASSWORD_SALT_ROUNDS < 4) {
    errors.push('PASSWORD_SALT_ROUNDS debe ser un entero >= 4')
  }

  if (AUTH_MAX_ACTIVE_SESSIONS < 1) {
    errors.push('AUTH_MAX_ACTIVE_SESSIONS debe ser >= 1')
  }

  if (AUTH_LOGIN_MAX_ATTEMPTS < 1) {
    errors.push('AUTH_LOGIN_MAX_ATTEMPTS debe ser >= 1')
  }

  if (AUTH_LOGIN_LOCK_WINDOW_MINUTES < 1) {
    errors.push('AUTH_LOGIN_LOCK_WINDOW_MINUTES debe ser >= 1')
  }

  if (errors.length) {
    throw new Error(`Configuración inválida:\n- ${errors.join('\n- ')}`)
  }
}
