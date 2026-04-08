const toNumber = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

export const CACHE_DEFAULT_TTL_MS = toNumber(process.env.CACHE_DEFAULT_TTL_MS, 60_000)
export const CACHE_MAX_ENTRIES = toNumber(process.env.CACHE_MAX_ENTRIES, 1_000)
export const CACHE_CLEANUP_INTERVAL_MS = toNumber(process.env.CACHE_CLEANUP_INTERVAL_MS, 30_000)
