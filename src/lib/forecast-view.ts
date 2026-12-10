import type {
  CurrentWeather,
  DailyWeather,
  ForecastResponse,
  HourlyWeather,
} from '@/types/forecast'

export interface HourlyPoint {
  time: string
  temperature: number
  weatherCode: number
  isDay: boolean
}

export interface DailyRow {
  date: string
  min: number
  max: number
  weatherCode: number
  precipitationProbability: number
  rangeStart: number
  rangeWidth: number
}

export interface TodaySummary {
  min: number
  max: number
  uvIndexMax: number | null
  sunrise: string
  sunset: string
}

interface ForecastView {
  current: CurrentWeather
  today: TodaySummary
  hourly: HourlyPoint[]
  daily: DailyRow[]
}

const HOURLY_WINDOW_SIZE = 24

export function selectHourlyWindow(
  hourly: HourlyWeather,
  currentTime: string,
  size = HOURLY_WINDOW_SIZE,
): HourlyPoint[] {
  const fromHour = `${currentTime.slice(0, 13)}:00`
  const start = hourly.time.findIndex((time) => time >= fromHour)
  if (start === -1) return []

  return hourly.time.slice(start, start + size).map((time, offset) => {
    const index = start + offset

    return {
      time,
      temperature: hourly.temperature_2m[index],
      weatherCode: hourly.weather_code[index],
      isDay: hourly.is_day[index] === 1,
    }
  })
}

export function selectDailyRows(daily: DailyWeather): DailyRow[] {
  const lowest = Math.min(...daily.temperature_2m_min)
  const highest = Math.max(...daily.temperature_2m_max)
  const span = highest - lowest || 1

  return daily.time.map((date, index) => {
    const min = daily.temperature_2m_min[index]
    const max = daily.temperature_2m_max[index]

    return {
      date,
      min,
      max,
      weatherCode: daily.weather_code[index],
      precipitationProbability: daily.precipitation_probability_max[index],
      rangeStart: ((min - lowest) / span) * 100,
      rangeWidth: ((max - min) / span) * 100,
    }
  })
}

function selectToday(daily: DailyWeather): TodaySummary {
  return {
    min: daily.temperature_2m_min[0],
    max: daily.temperature_2m_max[0],
    uvIndexMax: daily.uv_index_max[0],
    sunrise: daily.sunrise[0],
    sunset: daily.sunset[0],
  }
}

export function buildForecastView(forecast: ForecastResponse): ForecastView {
  return {
    current: forecast.current,
    today: selectToday(forecast.daily),
    hourly: selectHourlyWindow(forecast.hourly, forecast.current.time),
    daily: selectDailyRows(forecast.daily),
  }
}
