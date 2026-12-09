import type { City } from '@/types/city'
import type {
  CurrentWeather,
  DailyWeather,
  ForecastResponse,
  HourlyWeather,
} from '@/types/forecast'

import { isAbortError } from '@/lib/errors'

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast'

const CURRENT_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
].join(',')

const HOURLY_FIELDS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
  'is_day',
  'wind_speed_10m',
].join(',')

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'sunrise',
  'sunset',
  'uv_index_max',
  'precipitation_probability_max',
].join(',')

const CURRENT_NUMBER_FIELDS = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'weather_code',
  'cloud_cover',
  'pressure_msl',
  'wind_speed_10m',
  'wind_direction_10m',
] as const

const HOURLY_NUMBER_FIELDS = [
  'temperature_2m',
  'weather_code',
  'precipitation_probability',
  'is_day',
  'wind_speed_10m',
] as const

const DAILY_NUMBER_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'uv_index_max',
  'precipitation_probability_max',
] as const

export type ForecastErrorReason = 'network' | 'http' | 'invalid-response'

export class ForecastError extends Error {
  readonly reason: ForecastErrorReason

  constructor(reason: ForecastErrorReason) {
    super(`Forecast request failed: ${reason}`)
    this.name = 'ForecastError'
    this.reason = reason
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number')
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isCurrentWeather(value: unknown): value is CurrentWeather {
  if (!isRecord(value) || typeof value.time !== 'string') return false
  if (value.is_day !== 0 && value.is_day !== 1) return false

  return CURRENT_NUMBER_FIELDS.every((field) => typeof value[field] === 'number')
}

function isHourlyWeather(value: unknown): value is HourlyWeather {
  if (!isRecord(value) || !isStringArray(value.time) || value.time.length === 0) return false

  const time = value.time

  return HOURLY_NUMBER_FIELDS.every((field) => {
    const series = value[field]
    return isNumberArray(series) && series.length === time.length
  })
}

function isDailyWeather(value: unknown): value is DailyWeather {
  if (!isRecord(value) || !isStringArray(value.time) || value.time.length === 0) return false

  const time = value.time

  if (!isStringArray(value.sunrise) || value.sunrise.length !== time.length) return false
  if (!isStringArray(value.sunset) || value.sunset.length !== time.length) return false

  return DAILY_NUMBER_FIELDS.every((field) => {
    const series = value[field]
    return isNumberArray(series) && series.length === time.length
  })
}

function isForecastResponse(value: unknown): value is ForecastResponse {
  if (!isRecord(value) || typeof value.timezone !== 'string') return false

  return (
    isCurrentWeather(value.current) &&
    isHourlyWeather(value.hourly) &&
    isDailyWeather(value.daily)
  )
}

export async function fetchForecast(city: City, signal?: AbortSignal): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: city.latitude.toFixed(4),
    longitude: city.longitude.toFixed(4),
    current: CURRENT_FIELDS,
    hourly: HOURLY_FIELDS,
    daily: DAILY_FIELDS,
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  })

  let response: Response

  try {
    response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, { signal })
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ForecastError('network')
  }

  if (!response.ok) throw new ForecastError('http')

  let payload: unknown

  try {
    payload = await response.json()
  } catch (error) {
    if (isAbortError(error)) throw error
    throw new ForecastError('invalid-response')
  }

  if (!isForecastResponse(payload)) throw new ForecastError('invalid-response')

  return payload
}
