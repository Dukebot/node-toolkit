import { describe, expect, it, vi } from 'vitest'

import mongoose from 'mongoose'
import { DatabaseConnection } from '../../../src/infra/database/connection.js'

describe('DatabaseConnection', () => {
  it('retries connection attempts and finally succeeds', async () => {
    const connectSpy = vi
      .spyOn(mongoose, 'connect')
      .mockRejectedValueOnce(new Error('first failure'))
      .mockResolvedValueOnce({})

    const logger = { warn: vi.fn() }
    const db = new DatabaseConnection({
      uri: 'mongodb://localhost:27017/test',
      maxRetries: 1,
      initialDelayMs: 0,
      maxDelayMs: 0,
      logger,
    })

    await db.connect()

    expect(connectSpy).toHaveBeenCalledTimes(2)
    expect(logger.warn).toHaveBeenCalledTimes(1)

    connectSpy.mockRestore()
  })

  it('disconnect calls mongoose.disconnect when connected', async () => {
    const readyStateSpy = vi.spyOn(mongoose.connection, 'readyState', 'get').mockReturnValue(1)
    const disconnectSpy = vi.spyOn(mongoose, 'disconnect').mockResolvedValueOnce(undefined)

    const db = new DatabaseConnection()
    await db.disconnect()

    expect(disconnectSpy).toHaveBeenCalledTimes(1)

    readyStateSpy.mockRestore()
    disconnectSpy.mockRestore()
  })
})
