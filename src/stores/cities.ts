import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { City } from '@/types/city'

export const DEFAULT_CITY: City = {
  id: 524901,
  name: 'Москва',
  country: 'Россия',
  latitude: 55.7558,
  longitude: 37.6173,
  timezone: 'Europe/Moscow',
}

export function citiesMatch(first: City, second: City): boolean {
  return (
    first.latitude.toFixed(2) === second.latitude.toFixed(2) &&
    first.longitude.toFixed(2) === second.longitude.toFixed(2)
  )
}

export const useCitiesStore = defineStore(
  'cities',
  () => {
    const currentCity = ref<City>({ ...DEFAULT_CITY })
    const favorites = ref<City[]>([])

    function isFavorite(city: City): boolean {
      return favorites.value.some((favorite) => citiesMatch(favorite, city))
    }

    function setCurrentCity(city: City): void {
      currentCity.value = city
    }

    function addFavorite(city: City): void {
      if (!isFavorite(city)) favorites.value.push(city)
    }

    function removeFavorite(city: City): void {
      favorites.value = favorites.value.filter((favorite) => !citiesMatch(favorite, city))
    }

    return {
      currentCity,
      favorites,
      isFavorite,
      setCurrentCity,
      addFavorite,
      removeFavorite,
    }
  },
  {
    persist: {
      key: 'atlas:cities:v1',
      pick: ['currentCity', 'favorites'],
    },
  },
)
