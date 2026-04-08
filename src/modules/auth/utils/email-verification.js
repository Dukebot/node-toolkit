import crypto from 'crypto'

export class EmailVerification {
  constructor({ verifyTokenTtlMs = 24 * 60 * 60 * 1000, randomBytesSize = 32 } = {}) {
    this.verifyTokenTtlMs = Number(verifyTokenTtlMs)
    this.randomBytesSize = randomBytesSize
  }

  createEmailVerifyToken() {
    return crypto.randomBytes(this.randomBytesSize).toString('hex')
  }

  hashEmailVerifyToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex')
  }

  createEmailVerifyExpiry() {
    return new Date(Date.now() + this.verifyTokenTtlMs)
  }
}

export default EmailVerification
