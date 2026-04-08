import jwt from 'jsonwebtoken'

export class Jwt {
  constructor(cfg = {}) {
    this.authSecret = cfg.authSecret
    this.refreshSecret = cfg.refreshSecret
    this.accessExpiresIn = cfg.accessExpiresIn ?? '15m'
    this.refreshExpiresIn = cfg.refreshExpiresIn ?? '30d'
    this.issuer = cfg.issuer
    this.audience = cfg.audience

    if (!this.authSecret) {
      throw new Error('JWT: falta authSecret (define cfg.authSecret o AUTH_SECRET en .env)')
    }

    if (!this.refreshSecret) {
      throw new Error('JWT: falta refreshSecret (define cfg.refreshSecret o REFRESH_SECRET en .env)')
    }
  }

  get baseSignOpts() {
    const opts = {}
    if (this.issuer) opts.issuer = this.issuer
    if (this.audience) opts.audience = this.audience
    return opts
  }

  signAccessToken(payload, opts = {}) {
    return jwt.sign(payload, this.authSecret, {
      ...this.baseSignOpts,
      expiresIn: this.accessExpiresIn,
      ...opts,
    })
  }

  signRefreshToken(payload, opts = {}) {
    return jwt.sign(payload, this.refreshSecret, {
      ...this.baseSignOpts,
      expiresIn: this.refreshExpiresIn,
      ...opts,
    })
  }

  verifyAccessToken(token, opts = {}) {
    return jwt.verify(token, this.authSecret, { ...opts })
  }

  verifyRefreshToken(token, opts = {}) {
    return jwt.verify(token, this.refreshSecret, { ...opts })
  }

  get config() {
    return {
      accessExpiresIn: this.accessExpiresIn,
      refreshExpiresIn: this.refreshExpiresIn,
      issuer: this.issuer,
      audience: this.audience,
    }
  }
}

export default Jwt
