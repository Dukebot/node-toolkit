/**
 * Lightweight in-memory HTTP metrics collector.
 * Keeps reusable operational metrics without external dependencies.
 */
class HttpMetrics {
  constructor() {
    this.startedAt = new Date()
    this.requestsTotal = 0
    this.requestsInFlight = 0
    this.totalDurationMs = 0
    this.maxDurationMs = 0
    this.statusBuckets = {
      '2xx': 0,
      '3xx': 0,
      '4xx': 0,
      '5xx': 0,
      other: 0,
    }
  }

  onRequestStart() {
    this.requestsInFlight += 1
  }

  onRequestEnd({ statusCode, durationMs }) {
    this.requestsInFlight = Math.max(0, this.requestsInFlight - 1)
    this.requestsTotal += 1
    this.totalDurationMs += durationMs
    this.maxDurationMs = Math.max(this.maxDurationMs, durationMs)

    if (statusCode >= 200 && statusCode < 300) this.statusBuckets['2xx'] += 1
    else if (statusCode >= 300 && statusCode < 400) this.statusBuckets['3xx'] += 1
    else if (statusCode >= 400 && statusCode < 500) this.statusBuckets['4xx'] += 1
    else if (statusCode >= 500 && statusCode < 600) this.statusBuckets['5xx'] += 1
    else this.statusBuckets.other += 1
  }

  snapshot() {
    return {
      startedAt: this.startedAt.toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      requests: {
        total: this.requestsTotal,
        inFlight: this.requestsInFlight,
        avgDurationMs: this.requestsTotal > 0 ? Number((this.totalDurationMs / this.requestsTotal).toFixed(2)) : 0,
        maxDurationMs: Number(this.maxDurationMs.toFixed(2)),
        byStatus: { ...this.statusBuckets },
      },
      process: {
        pid: process.pid,
        memory: process.memoryUsage(),
      },
    }
  }
}

export const metrics = new HttpMetrics()

/**
 * Express middleware that measures request count, in-flight, and latency.
 */
export function httpMetricsMiddleware(req, res, next) {
  void req
  const started = process.hrtime.bigint()
  metrics.onRequestStart()

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - started) / 1_000_000
    metrics.onRequestEnd({ statusCode: res.statusCode, durationMs: elapsedMs })
  })

  next()
}
