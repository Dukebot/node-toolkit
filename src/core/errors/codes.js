/**
 * Centralized error code catalog.
 *
 * Use these constants instead of inline slugs to avoid duplicates
 * and keep frontend i18n mapping stable.
 */
export const ERROR_CODES = {
  COMMON: {
    BAD_REQUEST: 'bad-request',
    UNAUTHORIZED: 'unauthorized',
    FORBIDDEN: 'forbidden',
    NOT_FOUND: 'not-found',
    CONFLICT: 'conflict',
    INTERNAL_ERROR: 'internal-error',
    INTERNAL_APP_ERROR: 'internal-app-error',
    VALIDATION_FAILED: 'validation-failed',
    RESOURCE_NOT_FOUND: 'resource-not-found',
  },
  HTTP: {
    ROUTE_NOT_FOUND: 'route-not-found',
    CORS_ORIGIN_NOT_ALLOWED: 'cors-origin-not-allowed',
    MALFORMED_JSON_BODY: 'malformed-json-body',
    INVALID_PARAMETER_VALUE: 'invalid-parameter-value',
    DUPLICATE_RESOURCE: 'duplicate-resource',
    INVALID_OR_EXPIRED_TOKEN: 'invalid-or-expired-token',
  },
  AUTH: {
    USER_NOT_FOUND: 'user-not-found',
    INVALID_CREDENTIALS: 'invalid-credentials',
    ACCOUNT_BLOCKED: 'account-blocked',
    ACCOUNT_TEMPORARILY_LOCKED: 'account-temporarily-locked',
    EMAIL_NOT_VERIFIED: 'email-not-verified',
    INVALID_SESSION: 'invalid-session',
    SESSION_REQUIRED: 'session-required',
    SESSION_EXPIRED_OR_REVOKED: 'session-expired-or-revoked',
    EMAIL_ALREADY_REGISTERED: 'email-already-registered',
    VERIFICATION_TOKEN_REQUIRED: 'verification-token-required',
    INVALID_OR_EXPIRED_VERIFICATION_TOKEN: 'invalid-or-expired-verification-token',
    INVALID_CURRENT_PASSWORD: 'invalid-current-password',
    NEW_PASSWORD_MATCHES_CURRENT: 'new-password-matches-current',
    PASSWORD_RESET_EMAIL_NOT_SENT: 'password-reset-email-not-sent',
    INVALID_OR_EXPIRED_RESET_TOKEN: 'invalid-or-expired-reset-token',
    INSUFFICIENT_PERMISSIONS: 'insufficient-permissions',
  },
  APP: {
    APP_ERROR: 'app-error',
    INVALID_STATE: 'invalid-state',
    UNAUTHORIZED_ACTION: 'unauthorized-action',
    UPSTREAM_UNAVAILABLE: 'upstream-unavailable',
  },
  CRUD: {
    MODEL_NOT_FOUND: 'model-not-found',
  },
}

export default ERROR_CODES
