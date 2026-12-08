import { describe, expect, it } from 'vitest'

import { describeWeather } from '@/lib/weather-codes'

describe('describeWeather', () => {
  it('returns a Russian description and glyph kind for known codes', () => {
    expect(describeWeather(0)).toEqual({ label: 'Ясно', kind: 'clear' })
    expect(describeWeather(2)).toEqual({ label: 'Переменная облачность', kind: 'partly' })
    expect(describeWeather(3)).toEqual({ label: 'Пасмурно', kind: 'cloudy' })
    expect(describeWeather(45)).toEqual({ label: 'Туман', kind: 'fog' })
    expect(describeWeather(51)).toEqual({ label: 'Слабая морось', kind: 'drizzle' })
    expect(describeWeather(61)).toEqual({ label: 'Небольшой дождь', kind: 'rain' })
    expect(describeWeather(71)).toEqual({ label: 'Небольшой снег', kind: 'snow' })
    expect(describeWeather(95)).toEqual({ label: 'Гроза', kind: 'storm' })
  })

  it('falls back to a neutral condition for unknown codes', () => {
    expect(describeWeather(199)).toEqual({ label: 'Переменная облачность', kind: 'partly' })
  })
})
