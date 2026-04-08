import { metrics } from './metrics.js'

/**
 * Creates health and readiness handlers using injected dependencies.
 */
export function createHealthHandlers({ dbConnection, cache, mailer, logger }) {
  const scopedLogger = logger?.child ? logger.child({ module: 'health' }) : logger

  const getDependenciesHealth = async () => {
    const db = dbConnection?.getHealth?.() ?? { ok: false, status: 'unknown' }

    const cacheHealth = {
      ok: typeof cache?.size === 'function',
      status: typeof cache?.size === 'function' ? 'connected' : 'unknown',
      entries: typeof cache?.size === 'function' ? cache.size() : null,
    }

    let mail = { ok: true, status: 'skipped' }
    if (typeof mailer?.verifyConnection === 'function') {
      try {
        await mailer.verifyConnection()
        mail = { ok: true, status: 'connected' }
      } catch (error) {
        mail = {
          ok: false,
          status: 'error',
          message: error?.message || 'SMTP check failed',
        }
      }
    }

    return { db, cache: cacheHealth, mail }
  }

  const health = async (_req, res) => {
    const checks = await getDependenciesHealth()

    return res.status(200).json({
      ok: true,
      data: {
        status: 'ok',
        checks,
        metrics: metrics.snapshot(),
      },
    })
  }

  const ready = async (_req, res) => {
    const checks = await getDependenciesHealth()
    const isReady = Boolean(checks.db?.ok && checks.cache?.ok)

    if (!isReady) {
      scopedLogger?.warn?.({ checks }, 'Readiness probe failed')
    }

    return res.status(isReady ? 200 : 503).json({
      ok: isReady,
      data: {
        status: isReady ? 'ready' : 'not-ready',
        checks,
      },
    })
  }

  return { health, ready }
}
