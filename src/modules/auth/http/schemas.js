import { z } from 'zod'

const roleSchema = z.enum(['user', 'admin'])
const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, 'id inválido')

export const registerSchema = z.object({
  name: z.string().min(2, 'Nombre demasiado corto'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Password requerido'),
})

export const verifyEmailSchema = z.object({
  token: z.string().min(20, 'Token requerido'),
})

export const resendVerificationSchema = z.object({
  email: z.string().email('Email inválido'),
})

export const forgotSchema = z.object({
  email: z.string().email('Email inválido'),
})

export const resetSchema = z.object({
  token: z.string().min(10, 'Token requerido'),
  newPassword: z.string().min(6, 'Mínimo 6 caracteres'),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Password actual requerido'),
  newPassword: z.string().min(6, 'Mínimo 6 caracteres'),
})

export const refreshSchema = z.object({
  refreshToken: z.string().min(10, 'refreshToken inválido').optional(),
})

export const userIdParamSchema = z.object({
  id: objectIdSchema,
})

export const updateRolesSchema = z.object({
  roles: z.array(roleSchema).min(1, 'Debes indicar al menos un rol'),
})

export default {
  register: registerSchema,
  login: loginSchema,
  verifyEmail: verifyEmailSchema,
  resendVerification: resendVerificationSchema,
  changePassword: changePasswordSchema,
  forgot: forgotSchema,
  reset: resetSchema,
  refresh: refreshSchema,
  userIdParam: userIdParamSchema,
  updateRoles: updateRolesSchema,
}
