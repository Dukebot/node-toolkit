import crypto from 'crypto'

function parseDurationToMs(duration) {
  if (typeof duration === 'number') return duration
  const text = String(duration || '').trim().toLowerCase()
  const m = text.match(/^(\d+)(ms|s|m|h|d)$/)
  if (!m) return 30 * 24 * 60 * 60 * 1000
  const value = Number(m[1])
  const unit = m[2]
  const map = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 }
  return value * map[unit]
}

export class Session {
  constructor({ sessionTtl = '30d', randomBytesSize = 48 } = {}) {
    this.sessionTtlMs = parseDurationToMs(sessionTtl)
    this.randomBytesSize = randomBytesSize
  }

  createSessionToken() {
    return crypto.randomBytes(this.randomBytesSize).toString('base64url')
  }

  hashSessionToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
  }

  createSessionExpiry() {
    return new Date(Date.now() + this.sessionTtlMs)
  }

  toPublicSession(session) {
    return {
      id: session._id,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      revokedAt: session.revokedAt,
      userAgent: session.userAgent,
      ip: session.ip,
    }
  }
}

export default Session