import express from 'express'

import { validateBody, validateParams } from '#core/http/middlewares/validate.js'

import schemas from './schemas.js'
import { requireAuth, requireRoles } from './middlewares.js'
import { authController } from './controller.js'

const router = express.Router()

// ----- Registration & verification -----

router.post('/register', validateBody(schemas.register), authController.register)
router.post('/verify-email', validateBody(schemas.verifyEmail), authController.verifyEmail)
router.post('/resend-verification', validateBody(schemas.resendVerification), authController.resendVerification)
router.patch(
  '/users/:id/roles',
  requireAuth,
  requireRoles('admin'),
  validateParams(schemas.userIdParam),
  validateBody(schemas.updateRoles),
  authController.updateUserRoles
)

// ----- Session -----

router.post('/login', validateBody(schemas.login), authController.login)
router.post('/refresh', validateBody(schemas.refresh), authController.refresh)
router.post('/logout', authController.logout)
router.post('/logout-all', requireAuth, authController.logoutAll)
router.get('/me', requireAuth, authController.me)

// ----- Password recovery & change -----

router.post('/forgot-password', validateBody(schemas.forgot), authController.forgotPassword)
router.post('/reset-password', validateBody(schemas.reset), authController.resetPasswordByToken)
router.patch('/change-password', requireAuth, validateBody(schemas.changePassword), authController.updatePassword)

export default router
