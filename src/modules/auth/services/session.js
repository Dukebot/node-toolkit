import bcrypt from 'bcryptjs'

import { ERROR_CODES, HttpError } from '#core/errors/index.js'

import User from '../models/user.js'
import {
  buildSessionMeta,
  getValidSession,
  isLocked,
  registerLoginFailure,
  resetLoginGuard,
  sanitizeUser,
  session,
  trimActiveSessions,
} from '../helper.js'

/**
 * Authenticates a user and creates a fresh session token.
 */
export async function loginUser({ email, password }, meta) {
  const user = await User.findOne({ email }).select('+password +authSessions +emailVerify +loginGuard')

  if (!user) throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_CREDENTIALS, 'Invalid credentials')
  if (user.status !== 'active') throw HttpError.forbidden(ERROR_CODES.AUTH.ACCOUNT_BLOCKED, 'Account is blocked')
  if (isLocked(user)) throw HttpError.forbidden(ERROR_CODES.AUTH.ACCOUNT_TEMPORARILY_LOCKED, 'Account is temporarily locked')
  if (!user.emailVerified) throw HttpError.forbidden(ERROR_CODES.AUTH.EMAIL_NOT_VERIFIED, 'Email must be verified before login')

  const ok = await bcrypt.compare(password, user.password)
  if (!ok) {
    await registerLoginFailure(user)
    throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_CREDENTIALS, 'Invalid credentials')
  }

  await resetLoginGuard(user)

  const token = session.createSessionToken()
  const tokenHash = session.hashSessionToken(token)
  const expiresAt = session.createSessionExpiry()
  const metaData = buildSessionMeta(meta)

  user.authSessions.push({
    tokenHash,
    expiresAt,
    ...metaData,
  })

  trimActiveSessions(user)
  await user.save()

  const currentSession = user.authSessions[user.authSessions.length - 1]

  return {
    user: sanitizeUser(user),
    sessionToken: token,
    session: session.toPublicSession(currentSession),
  }
}

/**
 * Rotates session token preserving account and session metadata.
 */
export async function refreshSession(sessionToken, meta) {
  if (!sessionToken) throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_SESSION, 'Invalid session')

  const currentHash = session.hashSessionToken(sessionToken)
  const user = await User.findOne({ 'authSessions.tokenHash': currentHash }).select('+authSessions')
  if (!user) throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_SESSION, 'Invalid session')
  if (user.status !== 'active') throw HttpError.forbidden(ERROR_CODES.AUTH.ACCOUNT_BLOCKED, 'Account is blocked')

  const currentSession = getValidSession(user, currentHash)
  if (!currentSession) throw HttpError.unauthorized(ERROR_CODES.AUTH.SESSION_EXPIRED_OR_REVOKED, 'Session expired or revoked')

  currentSession.revokedAt = new Date()

  const nextToken = session.createSessionToken()
  const nextHash = session.hashSessionToken(nextToken)
  const expiresAt = session.createSessionExpiry()
  const metaData = buildSessionMeta(meta)

  user.authSessions.push({
    tokenHash: nextHash,
    expiresAt,
    ...metaData,
  })

  await user.save()

  const newSession = user.authSessions[user.authSessions.length - 1]

  return {
    user: sanitizeUser(user),
    sessionToken: nextToken,
    session: session.toPublicSession(newSession),
  }
}

/**
 * Revokes a single session if found. Idempotent by design.
 */
export async function logoutSession(sessionToken) {
  if (!sessionToken) return { loggedOut: true }

  const tokenHash = session.hashSessionToken(sessionToken)
  const user = await User.findOne({ 'authSessions.tokenHash': tokenHash }).select('+authSessions')
  if (!user) return { loggedOut: true }

  const activeSession = user.authSessions.find(s => s.tokenHash === tokenHash && !s.revokedAt)
  if (activeSession) {
    activeSession.revokedAt = new Date()
    await user.save()
  }

  return { loggedOut: true }
}

/**
 * Revokes all active sessions for a given user.
 */
export async function logoutAllSessions(userId) {
  const user = await User.findById(userId).select('+authSessions')
  if (!user) return { loggedOutAll: true }

  const now = new Date()
  user.authSessions.forEach(s => {
    if (!s.revokedAt) s.revokedAt = now
  })

  await user.save()
  return { loggedOutAll: true }
}

/**
 * Resolves authenticated user/session from a session token.
 */
export async function getSessionUser(sessionToken) {
  if (!sessionToken) throw HttpError.unauthorized(ERROR_CODES.AUTH.SESSION_REQUIRED, 'Session is required')

  const tokenHash = session.hashSessionToken(sessionToken)
  const user = await User.findOne({ 'authSessions.tokenHash': tokenHash }).select('+authSessions')
  if (!user) throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_SESSION, 'Invalid session')
  if (user.status !== 'active') throw HttpError.forbidden(ERROR_CODES.AUTH.ACCOUNT_BLOCKED, 'Account is blocked')

  const session = getValidSession(user, tokenHash)
  if (!session) throw HttpError.unauthorized(ERROR_CODES.AUTH.SESSION_EXPIRED_OR_REVOKED, 'Session expired or revoked')

  return {
    user,
    session,
    auth: {
      id: user._id,
      roles: user.roles || [],
      sessionId: session._id,
    },
  }
}
