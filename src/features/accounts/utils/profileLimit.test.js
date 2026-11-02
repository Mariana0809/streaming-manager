import { describe, it, expect } from 'vitest'
import { PROFILES_PER_ACCOUNT } from './profileLimit'

describe('cupo fijo por cuenta', () => {
  it('toda cuenta tiene 5 perfiles', () => {
    expect(PROFILES_PER_ACCOUNT).toBe(5)
  })
})
