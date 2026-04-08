import { ERROR_CODES, HttpError } from '#core/errors/index.js'

import { getSessionUser } from '../services/index.js'
import { cookie } from '../context.js'

/**
 * Extracts auth token from cookie first, then Authorization header,
 * then fallback legacy headers.
 */
function extractToken(req) {
  const cookieToken = cookie.readSessionCookie(req)
  if (cookieToken) return cookieToken

  const h = req.headers['authorization']
  if (h && h.startsWith('Bearer ')) return h.slice(7)

  return req.headers['x-access-token'] || req.headers['x-session-token']
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractToken(req)

    if (!token) return next(HttpError.unauthorized(ERROR_CODES.AUTH.SESSION_REQUIRED, 'Session is required'))

    const authResult = await getSessionUser(token)
    req.user = authResult.auth
    req.authSession = authResult.session
    req.authUser = authResult.user

    next()
  } catch {
    return next(HttpError.unauthorized(ERROR_CODES.AUTH.INVALID_SESSION, 'Invalid session'))
  }
}

/**
 * Role-based guard factory.
 */
export function requireRoles(...roles) {
  return (req, _res, next) => {
    const userRoles = req.user?.roles || []
    const allowed = roles.some(role => userRoles.includes(role))

    if (!allowed) {
      return next(HttpError.forbidden(ERROR_CODES.AUTH.INSUFFICIENT_PERMISSIONS, 'Insufficient permissions'))
    }

    next()
  }
}
