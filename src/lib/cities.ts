import type { City } from '@/types/city'

export function citiesMatch(first: City, second: City): boolean {
  return (
    first.latitude.toFixed(2) === second.latitude.toFixed(2) &&
    first.longitude.toFixed(2) === second.longitude.toFixed(2)
  )
}
