import { createPinia, setActivePinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp, nextTick } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'

import { DEFAULT_CITY } from '@/data/cities'
import { citiesMatch } from '@/lib/cities'
import { useCitiesStore } from '@/stores/cities'

describe('cities store', () => {
  beforeEach(() => {
    localStorage.clear()
    const pinia = createPinia()
    pinia.use(piniaPluginPersistedstate)
    createApp({ render: () => null }).use(pinia)
    setActivePinia(pinia)
  })

  it('starts with Moscow and an empty favorites list', () => {
    const store = useCitiesStore()

    expect(store.currentCity).toEqual(DEFAULT_CITY)
    expect(store.favorites).toEqual([])
  })

  it('changes the current city', () => {
    const store = useCitiesStore()
    const city = { ...DEFAULT_CITY, id: 1, name: 'Казань', latitude: 55.7963, longitude: 49.1088 }

    store.setCurrentCity(city)

    expect(store.currentCity.name).toBe('Казань')
  })

  it('deduplicates favorites by rounded coordinates, not by name', () => {
    const store = useCitiesStore()
    const first = { ...DEFAULT_CITY, id: 1, name: 'Москва' }
    const samePlace = { ...DEFAULT_CITY, id: 2, name: 'Moscow', latitude: 55.756, longitude: 37.617 }
    const other = { ...DEFAULT_CITY, id: 3, name: 'Москва', latitude: 59.9343, longitude: 30.3351 }

    store.addFavorite(first)
    store.addFavorite(samePlace)
    store.addFavorite(other)

    expect(store.favorites).toHaveLength(2)
    expect(store.isFavorite(samePlace)).toBe(true)
    expect(store.isFavorite(other)).toBe(true)
  })

  it('removes a favorite by rounded coordinates', () => {
    const store = useCitiesStore()
    const city = { ...DEFAULT_CITY, id: 10, name: 'Сочи', latitude: 43.5855, longitude: 39.7231 }

    store.addFavorite(city)
    store.removeFavorite({ ...city, id: 11, latitude: 43.5859 })

    expect(store.favorites).toEqual([])
  })

  it('matches cities by coordinates', () => {
    expect(citiesMatch(DEFAULT_CITY, { ...DEFAULT_CITY, latitude: 55.7559 })).toBe(true)
    expect(citiesMatch(DEFAULT_CITY, { ...DEFAULT_CITY, latitude: 55.77 })).toBe(false)
  })

  it('persists only the current city and favorites under the versioned key', async () => {
    const store = useCitiesStore()
    const city = { ...DEFAULT_CITY, id: 20, name: 'Тверь', latitude: 56.8587, longitude: 35.9176 }

    store.addFavorite(city)
    await nextTick()

    const stored = localStorage.getItem('atlas:cities:v1')
    expect(stored).not.toBeNull()

    const state: unknown = JSON.parse(stored ?? '{}')
    expect(state).toMatchObject({
      currentCity: { name: 'Москва' },
      favorites: [{ name: 'Тверь' }],
    })
    expect(Object.keys(state as Record<string, unknown>).sort()).toEqual([
      'currentCity',
      'favorites',
    ])
  })
})
