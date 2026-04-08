const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

// Base de datos
export const MONGO_URI = process.env.MONGO_URI ?? ''
export const DB_CONNECT_MAX_RETRIES = toNumber(process.env.DB_CONNECT_MAX_RETRIES, 3)
export const DB_CONNECT_RETRY_INITIAL_DELAY_MS = toNumber(process.env.DB_CONNECT_RETRY_INITIAL_DELAY_MS, 500)
export const DB_CONNECT_RETRY_BACKOFF_FACTOR = toNumber(process.env.DB_CONNECT_RETRY_BACKOFF_FACTOR, 2)
export const DB_CONNECT_RETRY_MAX_DELAY_MS = toNumber(process.env.DB_CONNECT_RETRY_MAX_DELAY_MS, 5000)
