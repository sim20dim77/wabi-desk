import { isRecord } from '@/lib/guards'
import type { City } from '@/types/city'

export function isCity(value: unknown): value is City {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.country === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    typeof value.timezone === 'string' &&
    (value.countryCode === undefined || typeof value.countryCode === 'string') &&
    (value.admin1 === undefined || typeof value.admin1 === 'string')
  )
}

export function citiesMatch(first: City, second: City): boolean {
  return (
    first.latitude.toFixed(2) === second.latitude.toFixed(2) &&
    first.longitude.toFixed(2) === second.longitude.toFixed(2)
  )
}

export function isFavoriteCity(favorites: City[], city: City): boolean {
  return favorites.some((favorite) => citiesMatch(favorite, city))
}
