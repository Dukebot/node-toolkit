import { success } from '#core/http/index.js'
import { logger } from '#core/logging/index.js'
import { createHealthHandlers } from '#core/observability/health.js'
import { metrics } from '#core/observability/metrics.js'
import { cache } from '#infra/cache/index.js'
import { dbConnection } from '#infra/database/index.js'
import { mailer } from '#infra/mail/index.js'

const healthHandlers = createHealthHandlers({
  dbConnection,
  cache,
  mailer,
  logger,
})

export async function entryPoint(_req, res) {
  return success(res, {
    name: 'node-api-template',
    status: 'ok',
    docs: 'Read README.md for setup and usage',
    probes: {
      health: '/api/health',
      ready: '/api/ready',
      metrics: '/api/metrics',
    },
  })
}

export const health = healthHandlers.health
export const ready = healthHandlers.ready

export async function metricsSnapshot(_req, res) {
  return success(res, metrics.snapshot())
}
