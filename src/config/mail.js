const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

// Email
export const SMTP_HOST = process.env.SMTP_HOST ?? ''
export const SMTP_PORT = process.env.SMTP_PORT ?? '587'
export const SMTP_USER = process.env.SMTP_USER ?? ''
export const SMTP_PASS = process.env.SMTP_PASS ?? ''
export const SMTP_FROM = process.env.SMTP_FROM ?? ''
export const SMTP_SECURE = (process.env.SMTP_SECURE ?? 'false').toLowerCase() === 'true'
export const APP_BASE_URL = process.env.APP_BASE_URL ?? ''
export const EMAIL_VERIFY_EXPIRES_IN = process.env.EMAIL_VERIFY_EXPIRES_IN ?? '24h'
export const EMAIL_RESET_EXPIRES_IN = process.env.EMAIL_RESET_EXPIRES_IN ?? '15m'
export const EMAIL_VERIFY_TOKEN_TTL_MS = toNumber(process.env.EMAIL_VERIFY_TOKEN_TTL_MS, 86400000)
