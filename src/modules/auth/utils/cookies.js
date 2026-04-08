export class Cookie {
  constructor({
    sessionCookieName = 'sid',
    sessionCookieSecure = false,
    sessionCookieSameSite = 'lax',
    sessionCookieDomain = '',
  } = {}) {
    this.sessionCookieName = sessionCookieName
    this.sessionCookieSecure = sessionCookieSecure
    this.sessionCookieSameSite = sessionCookieSameSite
    this.sessionCookieDomain = sessionCookieDomain
  }

  getSessionCookieName() {
    return this.sessionCookieName
  }

  readSessionCookie(req) {
    const raw = req.headers?.cookie
    if (!raw) return null

    const target = `${this.sessionCookieName}=`
    const parts = raw.split(';').map(v => v.trim())
    const hit = parts.find(p => p.startsWith(target))
    if (!hit) return null
    return decodeURIComponent(hit.slice(target.length))
  }

  getCookieOptions() {
    return {
      httpOnly: true,
      secure: this.sessionCookieSecure,
      sameSite: this.sessionCookieSameSite,
      path: '/',
      ...(this.sessionCookieDomain ? { domain: this.sessionCookieDomain } : {}),
    }
  }

  setSessionCookie(res, value, expiresAt) {
    res.cookie(this.sessionCookieName, value, {
      ...this.getCookieOptions(),
      expires: expiresAt,
    })
  }

  clearSessionCookie(res) {
    res.clearCookie(this.sessionCookieName, this.getCookieOptions())
  }
}

export default Cookie