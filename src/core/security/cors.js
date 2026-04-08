import cors from 'cors'

/**
 * Parses the `origins` input into an internal matching format.
 *
 * Why this exists:
 * We want one flexible config input that supports:
 * - wildcard (`*`) for open environments
 * - exact origins for production safety
 * - regex rules for multi-tenant/subdomain patterns
 *
 * Accepted input examples:
 * - "*"
 * - "https://app.example.com,https://admin.example.com"
 * - "/^https:\\/\\/.*\\.example\\.com$/"
 *
 * Returned type:
 * - '*' OR
 * - Array<string | RegExp>
 *
 * Supports:
 * - "*"
 * - comma-separated origins
 * - regex literals like /https:\/\/.*\\.example\\.com/
 */
function parseOrigins(originsStr) {
  const raw = (originsStr || '').trim()
  if (!raw || raw === '*') return '*'
  return raw
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)
    .map(item => {
      // Regex literal support: /pattern/flags
      if (item.startsWith('/') && item.lastIndexOf('/') > 0) {
        const last = item.lastIndexOf('/')
        const pattern = item.slice(1, last)
        const flags = item.slice(last + 1)
        return new RegExp(pattern, flags)
      }
      return item
    })
}

/**
 * Creates CORS middlewares used by Express.
 *
 * This returns two middleware functions:
 * - `preflight`: for `OPTIONS` requests (browser preflight)
 * - `cors`: for normal requests
 *
 * Typical usage in app bootstrap:
 *   const { preflight, cors } = createCors(config)
 *   app.options('*', preflight)
 *   app.use(cors)
 */
export function createCors({
  origins = '*',
  credentials = false,
  methods = 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  allowedHeaders = 'Authorization,Content-Type,Accept,Origin,X-Requested-With',
  exposedHeaders = 'Content-Length,Content-Range',
  maxAge = 600,
} = {}) {
  // Normalize configured origin rules once at startup.
  const parsedOrigins = parseOrigins(origins)
  // Ensure we always work with a boolean.
  const allowCreds = !!credentials

  // Browsers do not allow `Access-Control-Allow-Origin: *`
  // together with credentials=true. Enforce this early.
  if (allowCreds && parsedOrigins === '*') {
    throw new Error(
      'CORS: credentials=true cannot be used with "*" or empty origins. Please provide explicit origins or regex rules.'
    )
  }

  /**
   * Dynamic CORS options delegate per request.
   *
   * `cors` package calls this function on each request so we can
   * decide if that specific Origin is accepted.
   */
  function optionsDelegate(req, cb) {
    const requestOrigin = req.header('Origin')

    // Non-browser / same-origin request without Origin header.
    if (!requestOrigin) {
      return cb(null, {
        origin: true,
        credentials: allowCreds,
        methods,
        allowedHeaders,
        exposedHeaders,
        maxAge,
      })
    }

    // For requests with Origin header, we explicitly validate origin.
    let isAllowed = false
    if (parsedOrigins === '*') {
      isAllowed = true
    } else {
      isAllowed = parsedOrigins.some(rule =>
        rule instanceof RegExp ? rule.test(requestOrigin) : rule === requestOrigin
      )
    }

    if (!isAllowed) {
      // The global error handler maps this to a proper API response.
      return cb(new Error(`CORS: Origin not allowed: ${requestOrigin}`))
    }

    // If credentials are enabled, echo back the concrete origin.
    // Otherwise `true` is enough for the cors package.
    cb(null, {
      origin: allowCreds ? requestOrigin : true,
      credentials: allowCreds,
      methods,
      allowedHeaders,
      exposedHeaders,
      maxAge,
    })
  }

  // We reuse the same delegate for preflight and normal requests.
  return {
    preflight: cors(optionsDelegate),
    cors: cors(optionsDelegate),
  }
}
