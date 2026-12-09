import { ApiError, fetchJson } from '@/api/http'
import { isRecord } from '@/lib/guards'
import type { City } from '@/types/city'

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search'
const RESULT_LIMIT = 8

interface GeocodingResult {
  id: number
  name: string
  latitude: number
  longitude: number
  country?: string
  country_code?: string
  admin1?: string
  timezone?: string
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string'
}

function isGeocodingResult(value: unknown): value is GeocodingResult {
  if (!isRecord(value)) return false

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.latitude === 'number' &&
    typeof value.longitude === 'number' &&
    isOptionalString(value.country) &&
    isOptionalString(value.country_code) &&
    isOptionalString(value.admin1) &&
    isOptionalString(value.timezone)
  )
}

function toCity(result: GeocodingResult): City {
  return {
    id: result.id,
    name: result.name,
    country: result.country ?? '',
    countryCode: result.country_code,
    admin1: result.admin1,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone ?? 'UTC',
  }
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({
    name: query,
    count: String(RESULT_LIMIT),
    language: 'ru',
    format: 'json',
  })

  const payload = await fetchJson(`${GEOCODING_ENDPOINT}?${params.toString()}`, signal)

  if (!isRecord(payload)) throw new ApiError('invalid-response')

  const { results } = payload

  if (results === undefined) return []
  if (!Array.isArray(results) || !results.every(isGeocodingResult)) {
    throw new ApiError('invalid-response')
  }

  return results.map(toCity)
}
