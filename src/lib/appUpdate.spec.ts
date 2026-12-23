import { describe, expect, it } from 'vitest'

import { isNewerVersion } from '@/lib/appUpdate'

describe('isNewerVersion', () => {
  it('detects a higher patch, minor or major version', () => {
    expect(isNewerVersion('0.2.2', '0.2.1')).toBe(true)
    expect(isNewerVersion('0.3.0', '0.2.9')).toBe(true)
    expect(isNewerVersion('1.0.0', '0.9.9')).toBe(true)
  })

  it('returns false for the same or an older version', () => {
    expect(isNewerVersion('0.2.1', '0.2.1')).toBe(false)
    expect(isNewerVersion('0.2.0', '0.2.1')).toBe(false)
  })

  it('compares numbers, not strings', () => {
    expect(isNewerVersion('0.10.0', '0.9.0')).toBe(true)
  })

  it('treats missing segments as zero', () => {
    expect(isNewerVersion('1.0.1', '1.0')).toBe(true)
    expect(isNewerVersion('1.0', '1.0.0')).toBe(false)
  })
})
