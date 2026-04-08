import mongoose from 'mongoose'

/**
 * Small async delay helper used between retry attempts.
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Computes exponential backoff delay with an upper cap.
 */
function computeDelay(baseDelayMs, backoffFactor, maxDelayMs, attempt) {
  const delay = Math.round(baseDelayMs * Math.pow(backoffFactor, Math.max(0, attempt - 1)))
  return Math.min(delay, maxDelayMs)
}

/**
 * MongoDB connection service based on Mongoose.
 *
 * Design goals:
 * - reusable class (no direct config imports)
 * - constructor-based defaults
 * - resilient connection with retry/backoff
 */
export class DatabaseConnection {
  /**
   * @param {Object} [options]
   * @param {string} [options.uri] - MongoDB connection string.
   * @param {number} [options.maxRetries=3] - Max retry count after first failure.
   * @param {number} [options.initialDelayMs=500] - First retry delay in ms.
   * @param {number} [options.backoffFactor=2] - Exponential backoff multiplier.
   * @param {number} [options.maxDelayMs=5000] - Max delay cap in ms.
   * @param {Object} [options.logger] - Optional logger with warn(...) support.
   * @param {Object} [options.mongooseOptions={}] - Extra mongoose.connect options.
   */
  constructor({
    uri,
    maxRetries = 3,
    initialDelayMs = 500,
    backoffFactor = 2,
    maxDelayMs = 5000,
    logger,
    mongooseOptions = {},
  } = {}) {
    this.uri = uri
    this.maxRetries = Number(maxRetries)
    this.initialDelayMs = Number(initialDelayMs)
    this.backoffFactor = Number(backoffFactor)
    this.maxDelayMs = Number(maxDelayMs)
    this.logger = logger
    this.mongooseOptions = mongooseOptions
  }

  /**
   * Returns true when mongoose is in "connected" state.
   */
  isConnected() {
    return mongoose.connection.readyState === 1
  }

  /**
   * Returns a health snapshot for diagnostics/health endpoints.
   */
  getHealth() {
    const state = mongoose.connection.readyState
    const stateMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    }

    return {
      ok: state === 1,
      state,
      status: stateMap[state] || 'unknown',
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || null,
    }
  }

  /**
   * Connects to MongoDB with retry/backoff strategy.
   *
   * You can override constructor defaults per call.
   */
  async connect({
    uri = this.uri,
    maxRetries = this.maxRetries,
    initialDelayMs = this.initialDelayMs,
    backoffFactor = this.backoffFactor,
    maxDelayMs = this.maxDelayMs,
    logger = this.logger,
    mongooseOptions = this.mongooseOptions,
  } = {}) {
    let attempt = 0
    let lastError

    // total attempts = first try + retries
    while (attempt <= maxRetries) {
      try {
        attempt += 1
        await mongoose.connect(uri, mongooseOptions)
        return mongoose.connection
      } catch (err) {
        lastError = err
        if (attempt > maxRetries) break

        const delayMs = computeDelay(initialDelayMs, backoffFactor, maxDelayMs, attempt)
        // Optional structured logger (preferred in production).
        if (logger?.warn) {
          logger.warn(
            {
              attempt,
              totalAttempts: maxRetries + 1,
              delayMs,
              error: err?.message,
            },
            'Database connection attempt failed, scheduling retry'
          )
        } else {
          console.warn(
            `[db] connection attempt ${attempt}/${maxRetries + 1} failed. Retrying in ${delayMs}ms...`
          )
        }

        // Wait before next retry.
        await sleep(delayMs)
      }
    }

    throw lastError
  }

  /**
   * Gracefully disconnects Mongoose if currently connected.
   */
  async disconnect() {
    if (mongoose.connection.readyState === 0) return
    await mongoose.disconnect()
  }
}
