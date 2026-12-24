import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

import { isRecord } from '@/lib/guards'
import { safeLocalStorage } from '@/lib/storage'
import { applyTheme, DEFAULT_THEME_ID, isThemeId, type ThemeId } from '@/lib/themes'

interface SettingsState {
  themeId: ThemeId
}

function restoreSettingsState(raw: string): SettingsState {
  const fallback: SettingsState = { themeId: DEFAULT_THEME_ID }

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return fallback
  }

  if (!isRecord(value)) return fallback

  return {
    themeId: isThemeId(value.themeId) ? value.themeId : fallback.themeId,
  }
}

export const useSettingsStore = defineStore(
  'settings',
  () => {
    const themeId = ref<ThemeId>(DEFAULT_THEME_ID)

    function setTheme(id: ThemeId): void {
      themeId.value = id
    }

    watch(themeId, applyTheme, { immediate: true })

    return {
      themeId,
      setTheme,
    }
  },
  {
    persist: {
      key: 'atlas:settings:v1',
      pick: ['themeId'],
      storage: safeLocalStorage,
      serializer: {
        serialize: JSON.stringify,
        deserialize: restoreSettingsState,
      },
    },
  },
)
