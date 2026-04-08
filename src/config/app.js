import dotenv from 'dotenv'

// Load environment variables once for all config modules.
dotenv.config()

const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export const NODE_ENV = process.env.NODE_ENV ?? 'development'
export const PORT = process.env.PORT ?? '3000'
export const SHUTDOWN_TIMEOUT_MS = toNumber(process.env.SHUTDOWN_TIMEOUT_MS, 10000)
