import { asyncHandler, message, success } from '#core/http/index.js'

import * as service from '../services/index.js'

import { cookie } from '../context.js'

// ----- Registration & verification -----

export const register = asyncHandler(async (req, res) => {
  const result = await service.registerUser(req.body)
  return success(res, result, 201)
})

export const verifyEmail = asyncHandler(async (req, res) => {
  const result = await service.verifyEmailToken(req.body.token)
  return message(res, 'Email verificado correctamente', 200, result)
})

export const resendVerification = asyncHandler(async (req, res) => {
  const result = await service.resendVerificationEmail(req.body.email)
  return message(res, 'Si el email existe y no está verificado, se ha enviado un nuevo correo.', 200, result)
})

export const updateUserRoles = asyncHandler(async (req, res) => {
  const user = await service.updateUserRolesById(req.params.id, req.body.roles)
  return message(res, 'Roles actualizados correctamente', 200, user)
})

// ----- Session -----

export const login = asyncHandler(async (req, res) => {
  const result = await service.loginUser(req.body, {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  })

  cookie.setSessionCookie(res, result.sessionToken, result.session.expiresAt)

  return success(res, {
    user: result.user,
    session: result.session,
  })
})

export const me = asyncHandler(async (req, res) => {
  const user = await service.getCurrentUser(req.user?.id)
  return success(res, user)
})

export const refresh = asyncHandler(async (req, res) => {
  const cookieToken = cookie.readSessionCookie(req)
  const bodyToken = req.body?.refreshToken
  const result = await service.refreshSession(cookieToken || bodyToken, {
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  })

  cookie.setSessionCookie(res, result.sessionToken, result.session.expiresAt)
  
  return success(res, {
    user: result.user,
    session: result.session,
  })
})

export const logout = asyncHandler(async (req, res) => {
  const sessionToken = cookie.readSessionCookie(req) || req.body?.refreshToken
  await service.logoutSession(sessionToken)
  cookie.clearSessionCookie(res)
  return message(res, 'Sesión cerrada')
})

export const logoutAll = asyncHandler(async (req, res) => {
  await service.logoutAllSessions(req.user?.id)
  cookie.clearSessionCookie(res)
  return message(res, 'Todas las sesiones han sido cerradas')
})

// ----- Password recovery & change -----

export const updatePassword = asyncHandler(async (req, res) => {
  const result = await service.changePassword({
    userId: req.user?.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  })

  cookie.clearSessionCookie(res)
  return message(res, 'Contraseña actualizada correctamente', 200, result)
})

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await service.requestPasswordReset(req.body.email)
  return message(
    res,
    'Si el email existe y la cuenta está activa, se ha enviado el correo de restablecimiento.',
    200,
    result
  )
})

export const resetPasswordByToken = asyncHandler(async (req, res) => {
  const result = await service.resetPassword({
    token: req.body.token,
    newPassword: req.body.newPassword,
  })

  cookie.clearSessionCookie(res)
  return message(res, 'Contraseña restablecida correctamente', 200, result)
})

export const authController = {
  register,
  verifyEmail,
  resendVerification,
  updateUserRoles,
  login,
  me,
  refresh,
  logout,
  logoutAll,
  updatePassword,
  forgotPassword,
  resetPasswordByToken,
}
