import { describe, expect, it } from 'vitest'

import { createCors } from '#core/security/cors.js'

describe('createCors', () => {
  it('throws when credentials=true with wildcard origins', () => {
    expect(() => createCors({ origins: '*', credentials: true })).toThrow(
      /credentials=true cannot be used with "\*"/
    )
  })

  it('returns preflight and cors middleware functions', () => {
    const result = createCors({
      origins: 'https://app.example.com',
      credentials: true,
    })

    expect(typeof result.preflight).toBe('function')
    expect(typeof result.cors).toBe('function')
  })
})
