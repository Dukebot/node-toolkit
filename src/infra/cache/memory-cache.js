/**
 * Simple in-memory cache with TTL and max size.
 */
export class MemoryCache {
  constructor({ defaultTtlMs = 60_000, maxEntries = 1_000 } = {}) {
    this.defaultTtlMs = defaultTtlMs
    this.maxEntries = maxEntries
    this.store = new Map()
  }

  set(key, value, ttlMs = this.defaultTtlMs) {
    const expiresAt = ttlMs > 0 ? Date.now() + ttlMs : null

    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value
      if (oldestKey !== undefined) this.store.delete(oldestKey)
    }

    this.store.set(key, { value, expiresAt })
    return value
  }

  get(key) {
    const entry = this.store.get(key)
    if (!entry) return null

    if (entry.expiresAt && entry.expiresAt <= Date.now()) {
      this.store.delete(key)
      return null
    }

    return entry.value
  }

  has(key) {
    return this.get(key) !== null
  }

  delete(key) {
    return this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }

  cleanupExpired() {
    const now = Date.now()
    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt && entry.expiresAt <= now) {
        this.store.delete(key)
      }
    }
  }

  size() {
    return this.store.size
  }
}
