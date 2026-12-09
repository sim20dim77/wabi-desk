import type { ForecastResponse } from '@/types/forecast'

const hourlyTime = Array.from(
  { length: 48 },
  (_, index) => `2026-12-${index < 24 ? '08' : '09'}T${String(index % 24).padStart(2, '0')}:00`,
)

const dailyTime = [
  '2026-12-08',
  '2026-12-09',
  '2026-12-10',
  '2026-12-11',
  '2026-12-12',
  '2026-12-13',
  '2026-12-14',
]

export const forecastFixture: ForecastResponse = {
  timezone: 'Europe/Moscow',
  current: {
    time: '2026-12-08T14:00',
    temperature_2m: 21.4,
    relative_humidity_2m: 68,
    apparent_temperature: 19.8,
    is_day: 1,
    weather_code: 1,
    cloud_cover: 40,
    pressure_msl: 1012,
    wind_speed_10m: 12,
    wind_direction_10m: 45,
  },
  hourly: {
    time: hourlyTime,
    temperature_2m: hourlyTime.map((_, index) => 18 + (index % 5)),
    weather_code: hourlyTime.map(() => 1),
    precipitation_probability: hourlyTime.map((_, index) => (index % 4 === 0 ? 10 : 0)),
    is_day: hourlyTime.map((_, index) => (index % 24 >= 7 && index % 24 < 17 ? 1 : 0)),
    wind_speed_10m: hourlyTime.map(() => 11),
  },
  daily: {
    time: dailyTime,
    weather_code: dailyTime.map(() => 2),
    temperature_2m_max: dailyTime.map((_, index) => 21 + index),
    temperature_2m_min: dailyTime.map((_, index) => 12 + index),
    sunrise: dailyTime.map(() => '2026-12-08T08:45'),
    sunset: dailyTime.map(() => '2026-12-08T16:55'),
    uv_index_max: dailyTime.map(() => 2.6),
    precipitation_probability_max: dailyTime.map(() => 20),
  },
}
