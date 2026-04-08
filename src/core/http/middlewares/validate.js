import { HttpError, ERROR_CODES } from '#core/errors/index.js'

/**
 * Transforms a Zod error into a compact, frontend-friendly structure.
 *
 * Output format intentionally avoids exposing internal Zod objects,
 * providing only path + message for API consumers.
 */
function formatZodError(error) {
  return error.issues.map(issue => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
}

/**
 * Factory that builds validation middleware for a specific request source.
 *
 * @param {import('zod').ZodTypeAny} schema
 * @param {'body'|'query'|'params'} source
 */
function validate(schema, source) {
  return (req, _res, next) => {
    // `safeParse` avoids throwing and gives a deterministic result object.
    const parsed = schema.safeParse(req[source])

    if (!parsed.success) {
      // Return a typed 400 error with structured validation details.
      return next(
        HttpError.badRequest(
          ERROR_CODES.COMMON.VALIDATION_FAILED,
          'Validation failed',
          formatZodError(parsed.error)
        )
      )
    }

    // Replace original input with sanitized/coerced values from schema.
    req[source] = parsed.data
    next()
  }
}

/** Validates req.body against provided Zod schema. */
export const validateBody = schema => validate(schema, 'body')
/** Validates req.query against provided Zod schema. */
export const validateQuery = schema => validate(schema, 'query')
/** Validates req.params against provided Zod schema. */
export const validateParams = schema => validate(schema, 'params')
