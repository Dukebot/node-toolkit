import bcrypt from 'bcryptjs'

import { ERROR_CODES, HttpError } from '#core/errors/index.js'
import { APP_BASE_URL, PASSWORD_SALT_ROUNDS } from '../context.js'

import {
  buildPasswordChangedPayload,
  buildResetPasswordPayload,
} from '../emails/index.js'

import User from '../models/user.js'

import {
  createEmailVerifyExpiry,
  createEmailVerifyToken,
  hashEmailVerifyToken,
  sanitizeUser,
  sendAuthMail,
} from '../helper.js'

/**
 * Best-effort notification email after password update.
 */
async function sendPasswordChangedEmail(user) {
  try {
    await sendAuthMail(
      buildPasswordChangedPayload({
        email: user.email,
        name: user.name,
        appBaseUrl: APP_BASE_URL,
      })
    )
  } catch (err) {
    console.error('No se pudo enviar confirmación de cambio de contraseña:', err?.message ?? err)
  }
}

/**
 * Changes password for authenticated user and revokes active sessions.
 */
export async function changePassword({ userId, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password +authSessions')
  if (!user) throw HttpError.notFound(ERROR_CODES.AUTH.USER_NOT_FOUND, 'User not found')
  if (user.status !== 'active') throw HttpError.forbidden(ERROR_CODES.AUTH.ACCOUNT_BLOCKED, 'Account is blocked')

  const ok = await bcrypt.compare(currentPassword, user.password)
  if (!ok) throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_CURRENT_PASSWORD, 'Invalid current password')

  const same = await bcrypt.compare(newPassword, user.password)
  if (same) {
    throw HttpError.unauthorized(
      ERROR_CODES.AUTH.NEW_PASSWORD_MATCHES_CURRENT,
      'New password must differ from current password'
    )
  }

  user.password = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS)
  user.passwordChangedAt = new Date()

  const now = new Date()
  user.authSessions = (user.authSessions || []).map(s => {
    if (!s.revokedAt) s.revokedAt = now
    return s
  })

  await user.save()
  await sendPasswordChangedEmail(user)

  return {
    user: sanitizeUser(user),
    loggedOutAll: true,
  }
}

/**
 * Starts reset-password flow for active accounts.
 * Returns generic response to avoid account enumeration.
 */
export async function requestPasswordReset(email) {
  const user = await User.findOne({ email }).select('+resetPassword.tokenHash +resetPassword.expiresAt')
  if (!user || user.status !== 'active') return { ok: true }

  const token = createEmailVerifyToken()
  user.resetPassword = {
    tokenHash: hashEmailVerifyToken(token),
    expiresAt: createEmailVerifyExpiry(),
  }

  await user.save()

  try {
    await sendAuthMail(
      buildResetPasswordPayload({
        email: user.email,
        name: user.name,
        token,
        appBaseUrl: APP_BASE_URL,
      })
    )
  } catch {
    user.resetPassword = { tokenHash: null, expiresAt: null }
    await user.save()
    throw HttpError.conflict(ERROR_CODES.AUTH.PASSWORD_RESET_EMAIL_NOT_SENT, 'Password reset email could not be sent')
  }

  return { ok: true }
}

/**
 * Completes reset-password flow from reset token.
 */
export async function resetPassword({ token, newPassword }) {
  const tokenHash = hashEmailVerifyToken(token)
  const user = await User.findOne({
    'resetPassword.tokenHash': tokenHash,
    'resetPassword.expiresAt': { $gt: new Date() },
  }).select('+password +authSessions +resetPassword.tokenHash +resetPassword.expiresAt')

  if (!user || user.status !== 'active') {
    throw HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_OR_EXPIRED_RESET_TOKEN, 'Invalid or expired reset token')
  }

  const same = await bcrypt.compare(newPassword, user.password)
  if (same) {
    throw HttpError.unauthorized(
      ERROR_CODES.AUTH.NEW_PASSWORD_MATCHES_CURRENT,
      'New password must differ from current password'
    )
  }

  user.password = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS)
  user.passwordChangedAt = new Date()
  user.resetPassword = { tokenHash: null, expiresAt: null }

  const now = new Date()
  user.authSessions = (user.authSessions || []).map(s => {
    if (!s.revokedAt) s.revokedAt = now
    return s
  })

  await user.save()
  await sendPasswordChangedEmail(user)

  return {
    ok: true,
    user: sanitizeUser(user),
    loggedOutAll: true,
  }
}
