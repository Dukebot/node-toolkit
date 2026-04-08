/**
 * Sends a successful JSON response with the canonical shape:
 * { ok: true, data }
 */
export function success(res, data, statusCode = 200) {
  // Keep a stable success contract across all controllers.
  return res.status(statusCode).json({ ok: true, data })
}

/**
 * Sends a successful JSON response with a human-readable message.
 * Optionally includes `data` when provided.
 *
 * Shape:
 * { ok: true, message, data? }
 */
export function message(res, messageText, statusCode = 200, data) {
  return res.status(statusCode).json({
    ok: true,
    message: messageText,
    // Avoid sending `data: undefined` in the payload.
    ...(data !== undefined ? { data } : {}),
  })
}

/**
 * Wraps async Express handlers and forwards rejected promises to `next(err)`.
 *
 * This removes repetitive try/catch blocks in controllers and ensures
 * all async errors reach the global error middleware.
 */
export const asyncHandler = fn => (req, res, next) => {
  // Normalize sync/async handlers into a promise chain and delegate failures.
  Promise.resolve(fn(req, res, next)).catch(next)
}

export default { success, message, asyncHandler }
