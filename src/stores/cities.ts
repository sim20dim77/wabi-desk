import { defineStore } from 'pinia'
import { ref } from 'vue'

import { DEFAULT_CITY } from '@/data/cities'
import { citiesMatch, isCity, isFavoriteCity } from '@/lib/cities'
import { isRecord } from '@/lib/guards'
import { safeLocalStorage } from '@/lib/storage'
import type { City } from '@/types/city'

interface CitiesState {
  currentCity: City
  favorites: City[]
}

function restoreCitiesState(raw: string): CitiesState {
  const fallback: CitiesState = { currentCity: { ...DEFAULT_CITY }, favorites: [] }

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return fallback
  }

  if (!isRecord(value)) return fallback

  return {
    currentCity: isCity(value.currentCity) ? value.currentCity : fallback.currentCity,
    favorites: Array.isArray(value.favorites) ? value.favorites.filter(isCity) : [],
  }
}

export const useCitiesStore = defineStore(
  'cities',
  () => {
    const currentCity = ref<City>({ ...DEFAULT_CITY })
    const favorites = ref<City[]>([])

    function isFavorite(city: City): boolean {
      return isFavoriteCity(favorites.value, city)
    }

    function setCurrentCity(city: City): void {
      if (citiesMatch(currentCity.value, city)) return
      currentCity.value = city
    }

    function addFavorite(city: City): void {
      if (!isFavorite(city)) favorites.value.push(city)
    }

    function removeFavorite(city: City): void {
      favorites.value = favorites.value.filter((favorite) => !citiesMatch(favorite, city))
    }

    function toggleFavorite(city: City): void {
      if (isFavorite(city)) removeFavorite(city)
      else addFavorite(city)
    }

    return {
      currentCity,
      favorites,
      isFavorite,
      setCurrentCity,
      addFavorite,
      removeFavorite,
      toggleFavorite,
    }
  },
  {
    persist: {
      key: 'atlas:cities:v1',
      pick: ['currentCity', 'favorites'],
      storage: safeLocalStorage,
      serializer: {
        serialize: JSON.stringify,
        deserialize: restoreCitiesState,
      },
    },
  },
)
