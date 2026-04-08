import bcrypt from 'bcryptjs'

import { ERROR_CODES, HttpError } from '#core/errors/index.js'
import { PASSWORD_SALT_ROUNDS } from '../context.js'

import User from '../models/user.js'
import {
  hashEmailVerifyToken,
  issueEmailVerification,
  sanitizeUser,
} from '../helper.js'

/**
 * Registers a new user account and triggers email verification.
 */
export async function registerUser({ name, email, password }) {
  const exists = await User.findOne({ email })
  if (exists) throw HttpError.conflict(ERROR_CODES.AUTH.EMAIL_ALREADY_REGISTERED, 'Email already registered')

  const hash = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS)
  const user = await User.create({
    name,
    email,
    password: hash,
    emailVerified: false,
  })

  await issueEmailVerification(user)

  return {
    user: sanitizeUser(user),
    requiresEmailVerification: true,
  }
}

/**
 * Confirms account ownership from verification token.
 */
export async function verifyEmailToken(token) {
  if (!token) throw HttpError.unauthorized(ERROR_CODES.AUTH.VERIFICATION_TOKEN_REQUIRED, 'Verification token is required')

  const tokenHash = hashEmailVerifyToken(token)
  const user = await User.findOne({
    'emailVerify.tokenHash': tokenHash,
    'emailVerify.expiresAt': { $gt: new Date() },
  }).select('+emailVerify')

  if (!user) {
    throw HttpError.unauthorized(
      ERROR_CODES.AUTH.INVALID_OR_EXPIRED_VERIFICATION_TOKEN,
      'Invalid or expired verification token'
    )
  }

  user.emailVerified = true
  user.emailVerify = null
  await user.save()

  return { user: sanitizeUser(user) }
}

/**
 * Re-sends verification email when account is pending verification.
 * Returns generic success to avoid user enumeration.
 */
export async function resendVerificationEmail(email) {
  const user = await User.findOne({ email }).select('+emailVerify')
  if (!user) return { sent: true }
  if (user.emailVerified) return { sent: false, alreadyVerified: true }

  await issueEmailVerification(user)
  return { sent: true }
}

/**
 * Admin use-case to update user roles.
 */
export async function updateUserRolesById(id, roles) {
  const user = await User.findByIdAndUpdate(
    id,
    { roles },
    { new: true, runValidators: true }
  )

  if (!user) throw HttpError.notFound(ERROR_CODES.AUTH.USER_NOT_FOUND, 'User not found')
  return sanitizeUser(user)
}
