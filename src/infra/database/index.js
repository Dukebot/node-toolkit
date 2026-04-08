import {
  DB_CONNECT_MAX_RETRIES,
  DB_CONNECT_RETRY_BACKOFF_FACTOR,
  DB_CONNECT_RETRY_INITIAL_DELAY_MS,
  DB_CONNECT_RETRY_MAX_DELAY_MS,
  MONGO_URI,
} from '#config'

import { DatabaseConnection } from './connection.js'

/**
 * Global database connection instance for the app.
 */
export const dbConnection = new DatabaseConnection({
  uri: MONGO_URI,
  maxRetries: DB_CONNECT_MAX_RETRIES,
  initialDelayMs: DB_CONNECT_RETRY_INITIAL_DELAY_MS,
  backoffFactor: DB_CONNECT_RETRY_BACKOFF_FACTOR,
  maxDelayMs: DB_CONNECT_RETRY_MAX_DELAY_MS,
})

export { DatabaseConnection }
export * from './repository.js'
