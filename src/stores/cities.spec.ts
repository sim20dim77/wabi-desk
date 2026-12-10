import { createPinia, setActivePinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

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
    const samePlace = {
      ...DEFAULT_CITY,
      id: 2,
      name: 'Moscow',
      latitude: 55.756,
      longitude: 37.617,
    }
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

  it('toggles a favorite on and off', () => {
    const store = useCitiesStore()
    const city = { ...DEFAULT_CITY, id: 30, name: 'Казань', latitude: 55.7963, longitude: 49.1088 }

    store.toggleFavorite(city)
    expect(store.isFavorite(city)).toBe(true)

    store.toggleFavorite(city)
    expect(store.favorites).toEqual([])
  })

  it('keeps the current city object when the same place is selected again', () => {
    const store = useCitiesStore()

    store.setCurrentCity({ ...DEFAULT_CITY, name: 'Moscow', latitude: 55.756, longitude: 37.617 })

    expect(store.currentCity.name).toBe('Москва')
  })

  describe('damaged storage', () => {
    const KEY = 'atlas:cities:v1'

    function startStore() {
      const pinia = createPinia()
      pinia.use(piniaPluginPersistedstate)
      createApp({ render: () => null }).use(pinia)
      setActivePinia(pinia)
      return useCitiesStore()
    }

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('falls back to Moscow when the stored JSON is broken', () => {
      localStorage.setItem(KEY, '{not json')

      const store = startStore()

      expect(store.currentCity).toEqual(DEFAULT_CITY)
      expect(store.favorites).toEqual([])
    })

    it('ignores a malformed selected city and drops malformed favorites', () => {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          currentCity: { name: 'Без координат' },
          favorites: [{ id: 1 }, 'Токио', { ...DEFAULT_CITY, id: 2, name: 'Тверь' }],
        }),
      )

      const store = startStore()

      expect(store.currentCity).toEqual(DEFAULT_CITY)
      expect(store.favorites.map((city) => city.name)).toEqual(['Тверь'])
    })

    it('keeps working when localStorage is unavailable', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Access denied', 'SecurityError')
      })
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      })

      const store = startStore()
      store.addFavorite({ ...DEFAULT_CITY, id: 3, name: 'Казань', latitude: 55.7963 })

      expect(store.currentCity).toEqual(DEFAULT_CITY)
      expect(store.favorites).toHaveLength(1)
    })
  })

  describe('after a reload', () => {
    const TOKYO = {
      ...DEFAULT_CITY,
      id: 1850147,
      name: 'Токио',
      country: 'Япония',
      latitude: 35.6895,
      longitude: 139.6917,
      timezone: 'Asia/Tokyo',
    }

    function reloadCitiesStore() {
      const pinia = createPinia()
      pinia.use(piniaPluginPersistedstate)
      createApp({ render: () => null }).use(pinia)
      setActivePinia(pinia)
      return useCitiesStore()
    }

    it('restores the selected city and favorites', async () => {
      const store = useCitiesStore()
      store.setCurrentCity(TOKYO)
      store.addFavorite(TOKYO)
      await nextTick()

      const restored = reloadCitiesStore()

      expect(restored.currentCity.name).toBe('Токио')
      expect(restored.favorites.map((city) => city.name)).toEqual(['Токио'])
    })

    it('keeps a removed favorite removed', async () => {
      const store = useCitiesStore()
      store.addFavorite(TOKYO)
      store.removeFavorite(TOKYO)
      await nextTick()

      const restored = reloadCitiesStore()

      expect(restored.favorites).toEqual([])
    })

    it('falls back to Moscow and no favorites when storage is cleared', async () => {
      const store = useCitiesStore()
      store.setCurrentCity(TOKYO)
      store.addFavorite(TOKYO)
      await nextTick()

      localStorage.clear()
      const restored = reloadCitiesStore()

      expect(restored.currentCity).toEqual(DEFAULT_CITY)
      expect(restored.favorites).toEqual([])
    })
  })
})
