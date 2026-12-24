import { Capacitor, SystemBars } from '@capacitor/core'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { applySystemBarsStyle } from '@/lib/system-bars'

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: vi.fn(() => false) },
  SystemBars: { setStyle: vi.fn(() => Promise.resolve()) },
  SystemBarsStyle: { Dark: 'DARK', Light: 'LIGHT', Default: 'DEFAULT' },
  SystemBarType: { StatusBar: 'StatusBar', NavigationBar: 'NavigationBar' },
}))

describe('system bars', () => {
  beforeEach(() => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false)
    vi.mocked(SystemBars.setStyle).mockClear()
  })

  it('does nothing outside the native app', () => {
    applySystemBarsStyle(true)

    expect(SystemBars.setStyle).not.toHaveBeenCalled()
  })

  it('sets light icons for a light theme on both system bars', () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true)

    applySystemBarsStyle(false)

    expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'LIGHT', bar: 'StatusBar' })
    expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'LIGHT', bar: 'NavigationBar' })
  })

  it('sets light icons for a dark theme on both system bars', () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true)

    applySystemBarsStyle(true)

    expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'DARK', bar: 'StatusBar' })
    expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'DARK', bar: 'NavigationBar' })
  })
})
