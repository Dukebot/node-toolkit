import './app.js'

// CORS
export const CORS_ORIGINS = process.env.CORS_ORIGINS ?? ''
export const CORS_CREDENTIALS = process.env.CORS_CREDENTIALS ?? 'false'
export const CORS_METHODS = process.env.CORS_METHODS ?? 'GET,POST,PUT,PATCH,DELETE,OPTIONS'
export const CORS_ALLOWED_HEADERS = process.env.CORS_ALLOWED_HEADERS ?? 'Authorization,Content-Type,Accept,Origin,X-Requested-With'
export const CORS_EXPOSED_HEADERS = process.env.CORS_EXPOSED_HEADERS ?? 'Content-Length,Content-Range'
export const CORS_MAX_AGE = process.env.CORS_MAX_AGE ?? '600'

// Rate limit
export const RL_GLOBAL_WINDOW_MS = process.env.RL_GLOBAL_WINDOW_MS ?? '60000'
export const RL_GLOBAL_MAX = process.env.RL_GLOBAL_MAX ?? '300'
export const RL_AUTH_WINDOW_MS = process.env.RL_AUTH_WINDOW_MS ?? '60000'
export const RL_AUTH_MAX = process.env.RL_AUTH_MAX ?? '30'
