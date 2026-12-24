import { createPinia, setActivePinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp, nextTick } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'

import { useSettingsStore } from '@/stores/settings'

const KEY = 'atlas:settings:v1'

function startStore() {
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)
  createApp({ render: () => null }).use(pinia)
  setActivePinia(pinia)
  return useSettingsStore()
}

describe('settings store', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('style')
  })

  it('starts with the warm paper theme', () => {
    const store = startStore()

    expect(store.themeId).toBe('paper')
    expect(document.documentElement.style.getPropertyValue('--bg')).toBe('#f2f1ed')
  })

  it('changes the theme and applies it to the page', async () => {
    const store = startStore()

    store.setTheme('amber')
    await nextTick()

    expect(store.themeId).toBe('amber')
    expect(document.documentElement.style.getPropertyValue('--accent')).toBe('#e08a2e')
  })

  it('persists the chosen theme under a versioned key', async () => {
    const store = startStore()

    store.setTheme('slate')
    await nextTick()

    const state: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    expect(state).toEqual({ themeId: 'slate' })
  })

  it('restores the saved theme after a reload', async () => {
    const store = startStore()
    store.setTheme('neon')
    await nextTick()

    const restored = startStore()

    expect(restored.themeId).toBe('neon')
  })

  it('falls back to the default theme when the stored theme is unknown or broken', () => {
    localStorage.setItem(KEY, JSON.stringify({ themeId: 'solarized' }))
    expect(startStore().themeId).toBe('paper')

    localStorage.setItem(KEY, '{not json')
    expect(startStore().themeId).toBe('paper')
  })
})
