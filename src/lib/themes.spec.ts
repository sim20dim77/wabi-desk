import { afterEach, describe, expect, it, vi } from 'vitest'

import { applyTheme, isThemeId, THEMES } from '@/lib/themes'

describe('themes', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
    document.head.innerHTML = ''
    delete window.wabiDesk
  })

  it('has six unique themes with Russian names', () => {
    const ids = THEMES.map((theme) => theme.id)

    expect(THEMES).toHaveLength(6)
    expect(new Set(ids).size).toBe(6)
    expect(THEMES.every((theme) => theme.name.length > 0)).toBe(true)
  })

  it('recognizes only known theme ids', () => {
    expect(isThemeId('night')).toBe(true)
    expect(isThemeId('solarized')).toBe(false)
    expect(isThemeId(undefined)).toBe(false)
  })

  it('writes the chosen palette to the root CSS variables', () => {
    applyTheme('night')

    const style = document.documentElement.style
    expect(style.getPropertyValue('--bg')).toBe('#14161c')
    expect(style.getPropertyValue('--accent')).toBe('#ff7a8a')
    expect(style.getPropertyValue('--orb-ring')).toBe('rgba(29, 32, 41, 0.3)')
  })

  it('updates the theme-color meta tag and the desktop window background', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#F2F1ED" />'
    const setWindowBackground = vi.fn()
    window.wabiDesk = { setWindowBackground }

    applyTheme('neon')

    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#0d0b14',
    )
    expect(setWindowBackground).toHaveBeenCalledWith('#0d0b14')
  })

  it('works without the desktop bridge', () => {
    expect(() => applyTheme('sage')).not.toThrow()
  })
})
