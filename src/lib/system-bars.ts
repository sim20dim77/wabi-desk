import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'

export function applySystemBarsStyle(dark: boolean): void {
  if (!Capacitor.isNativePlatform()) return

  const style = dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light
  Promise.all([
    SystemBars.setStyle({ style, bar: SystemBarType.StatusBar }),
    SystemBars.setStyle({ style, bar: SystemBarType.NavigationBar }),
  ]).catch((error: unknown) => {
    console.warn('Не удалось обновить цвет системных панелей', error)
  })
}
