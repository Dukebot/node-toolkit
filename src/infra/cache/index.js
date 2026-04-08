import {
  CACHE_CLEANUP_INTERVAL_MS,
  CACHE_DEFAULT_TTL_MS,
  CACHE_MAX_ENTRIES,
} from '#config'

import { MemoryCache } from './memory-cache.js'

export const cache = new MemoryCache({
  defaultTtlMs: CACHE_DEFAULT_TTL_MS,
  maxEntries: CACHE_MAX_ENTRIES,
})

if (CACHE_CLEANUP_INTERVAL_MS > 0) {
  setInterval(() => cache.cleanupExpired(), CACHE_CLEANUP_INTERVAL_MS).unref?.()
}

export { MemoryCache }
