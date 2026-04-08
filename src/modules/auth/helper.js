import { ERROR_CODES, HttpError } from '#core/errors/index.js'

import {
  APP_BASE_URL,
  AUTH_LOGIN_LOCK_WINDOW_MINUTES,
  AUTH_LOGIN_MAX_ATTEMPTS,
  AUTH_MAX_ACTIVE_SESSIONS,
  EMAIL_VERIFY_TOKEN_TTL_MS,
  REFRESH_EXPIRES_IN,
  mailer,
} from './context.js'

import User from './models/user.js'

import { buildVerifyEmailPayload } from './emails/index.js'

import Session from './utils/session.js'
import EmailVerification from './utils/email-verification.js'

export const session = new Session({ sessionTtl: REFRESH_EXPIRES_IN })
const emailVerification = new EmailVerification({ verifyTokenTtlMs: EMAIL_VERIFY_TOKEN_TTL_MS })

export function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    roles: user.roles,
    status: user.status,
    emailVerified: user.emailVerified,
  }
}

/**
 * Sends an auth-related email using the shared core mailer.
 *
 * Keeping this wrapper in auth module helps encapsulate usage
 * so service files don't depend directly on transport details.
 */
export async function sendAuthMail(payload) {
  return mailer.send(payload)
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId)
  if (!user) throw HttpError.notFound(ERROR_CODES.AUTH.USER_NOT_FOUND, 'User not found')
  return sanitizeUser(user)
}

export function buildSessionMeta(meta = {}) {
  return {
    ip: meta.ip || '',
    userAgent: meta.userAgent || '',
  }
}

export function getValidSession(user, tokenHash) {
  const now = Date.now()
  return user.authSessions.find(
    s =>
      s.tokenHash === tokenHash &&
      !s.revokedAt &&
      s.expiresAt &&
      new Date(s.expiresAt).getTime() > now
  )
}

export function isLocked(user) {
  const lockUntil = user?.loginGuard?.lockUntil
  return lockUntil && new Date(lockUntil).getTime() > Date.now()
}

export async function registerLoginFailure(user) {
  const now = new Date()
  const guard = user.loginGuard || {}
  const failedAttempts = Number(guard.failedAttempts || 0) + 1

  const update = {
    loginGuard: {
      failedAttempts,
      lastFailedAt: now,
      lockUntil: failedAttempts >= AUTH_LOGIN_MAX_ATTEMPTS
        ? new Date(now.getTime() + AUTH_LOGIN_LOCK_WINDOW_MINUTES * 60 * 1000)
        : guard.lockUntil || null,
    },
  }

  await User.updateOne({ _id: user._id }, { $set: update })
}

export async function resetLoginGuard(user) {
  if (!user?.loginGuard) return

  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        'loginGuard.failedAttempts': 0,
        'loginGuard.lastFailedAt': null,
        'loginGuard.lockUntil': null,
      },
    }
  )
}

export function trimActiveSessions(user) {
  const now = Date.now()

  user.authSessions = (user.authSessions || []).filter(s => {
    if (s.revokedAt) return false
    if (!s.expiresAt) return false
    return new Date(s.expiresAt).getTime() > now
  })

  const max = Math.max(1, AUTH_MAX_ACTIVE_SESSIONS)
  if (user.authSessions.length > max) {
    const sorted = [...user.authSessions].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    const toDrop = sorted.length - max
    const idsToDrop = new Set(sorted.slice(0, toDrop).map(s => String(s._id)))
    user.authSessions = user.authSessions.filter(s => !idsToDrop.has(String(s._id)))
  }
}

export function createEmailVerifyToken() {
  return emailVerification.createEmailVerifyToken()
}

export function hashEmailVerifyToken(token) {
  return emailVerification.hashEmailVerifyToken(token)
}

export function createEmailVerifyExpiry() {
  return emailVerification.createEmailVerifyExpiry()
}

export async function issueEmailVerification(user) {
  const verifyToken = createEmailVerifyToken()

  user.emailVerify = {
    tokenHash: hashEmailVerifyToken(verifyToken),
    expiresAt: createEmailVerifyExpiry(),
    sentAt: new Date(),
  }

  await user.save()

  await sendAuthMail(
    buildVerifyEmailPayload({
      email: user.email,
      name: user.name,
      token: verifyToken,
      appBaseUrl: APP_BASE_URL,
    })
  )
}
