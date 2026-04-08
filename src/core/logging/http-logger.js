import pinoHttp from 'pino-http'
import { randomUUID } from 'node:crypto'

/**
 * Creates HTTP request logging middleware based on pino-http.
 *
 * @param {import('pino').Logger} logger
 * @param {Object} [options]
 * @param {string} [options.requestIdHeader='x-request-id']
 * @returns {import('express').RequestHandler}
 */
export function createHttpLogger(logger, { requestIdHeader = 'x-request-id' } = {}) {
  const requestIdHeaderLower = String(requestIdHeader).toLowerCase()

  return pinoHttp({
    logger,
    // Reuse incoming request id when provided by clients/proxies.
    genReqId: (req, res) => {
      const incoming = req.headers?.[requestIdHeaderLower]
      const requestId = incoming || req.id || res.locals?.requestId || randomUUID()
      res.locals.requestId = requestId
      res.setHeader(requestIdHeader, requestId)
      return requestId
    },
    // Enrich each log line with useful request metadata.
    customProps: req => ({
      requestId: req.id,
      ip: req.ip,
      method: req.method,
      path: req.originalUrl || req.url,
      userId: req.user?.id || null,
    }),
    autoLogging: {
      ignore: req => req.url === '/healthz',
    },
    customSuccessMessage: (req, res) => `${req.method} ${req.url} -> ${res.statusCode}`,
    customErrorMessage: (req, res, err) => `ERROR ${req.method} ${req.url} -> ${res.statusCode}: ${err.message}`,
  })
}
