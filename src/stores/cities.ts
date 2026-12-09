import { defineStore } from 'pinia'
import { ref } from 'vue'

import { DEFAULT_CITY } from '@/data/cities'
import { citiesMatch } from '@/lib/cities'
import type { City } from '@/types/city'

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
