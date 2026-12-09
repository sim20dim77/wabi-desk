import { defineStore } from 'pinia'
import { ref } from 'vue'

import { DEFAULT_CITY } from '@/data/cities'
import { citiesMatch, isFavoriteCity } from '@/lib/cities'
import type { City } from '@/types/city'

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
    },
  },
)
