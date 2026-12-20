import { describe, expect, it } from 'vitest'

import {
  formatCityClock,
  formatCityDate,
  formatClockWithSeconds,
  formatCoordinates,
  formatLocalTime,
  formatLocalWeekday,
  formatTemperature,
  formatTemperatureSpeech,
  formatTimezoneOffset,
  formatWindDirection,
} from '@/lib/format'

describe('formatTemperature', () => {
  it('adds a plus sign for positive values when requested', () => {
    expect(formatTemperature(21.4, true)).toBe('+21°')
  })

  it('uses a true minus sign for negative values', () => {
    expect(formatTemperature(-5.2)).toBe('\u22125°')
    expect(formatTemperature(-5.2, true)).toBe('\u22125°')
  })

  it('does not add a sign to zero', () => {
    expect(formatTemperature(0, true)).toBe('0°')
  })
})

describe('formatTemperatureSpeech', () => {
  it('declines the word "градус" correctly', () => {
    expect(formatTemperatureSpeech(21)).toBe('21 градус')
    expect(formatTemperatureSpeech(22)).toBe('22 градуса')
    expect(formatTemperatureSpeech(25)).toBe('25 градусов')
    expect(formatTemperatureSpeech(11)).toBe('11 градусов')
    expect(formatTemperatureSpeech(-5)).toBe('минус 5 градусов')
  })
})

describe('formatWindDirection', () => {
  it('maps degrees to Russian compass points', () => {
    expect(formatWindDirection(0)).toBe('С')
    expect(formatWindDirection(45)).toBe('СВ')
    expect(formatWindDirection(90)).toBe('В')
    expect(formatWindDirection(225)).toBe('ЮЗ')
    expect(formatWindDirection(360)).toBe('С')
    expect(formatWindDirection(-45)).toBe('СЗ')
  })
})

describe('formatCoordinates', () => {
  it('formats latitude and longitude with hemispheres', () => {
    expect(formatCoordinates(55.7558, 37.6173)).toBe('55.7558° с. ш. · 37.6173° в. д.')
    expect(formatCoordinates(-33.8688, -70.6693)).toBe('33.8688° ю. ш. · 70.6693° з. д.')
  })
})

describe('city time formatting', () => {
  const instant = new Date(Date.UTC(2026, 11, 8, 11, 5))

  it('formats the clock in the city timezone', () => {
    expect(formatCityClock(instant, 'Europe/Moscow')).toBe('14:05')
  })

  it('formats the clock with seconds in the given timezone', () => {
    expect(formatClockWithSeconds(instant, 'Europe/Moscow')).toBe('14:05:00')
  })

  it('formats the date in the city timezone', () => {
    expect(formatCityDate(instant, 'Europe/Moscow')).toBe('Вторник, 8 декабря')
  })

  it('formats the timezone offset', () => {
    expect(formatTimezoneOffset(instant, 'Europe/Moscow')).toBe('UTC+3')
    expect(formatTimezoneOffset(instant, 'UTC')).toBe('UTC')
  })
})

describe('formatLocalTime', () => {
  it('extracts local time from an API string without creating a Date', () => {
    expect(formatLocalTime('2026-12-08T14:05')).toBe('14:05')
    expect(formatLocalTime('2026-12-08T23:00')).toBe('23:00')
    expect(formatLocalTime('неизвестно')).toBe('неизвестно')
  })
})

describe('formatLocalWeekday', () => {
  it('returns the weekday of a local date string regardless of the runtime timezone', () => {
    expect(formatLocalWeekday('2026-12-08')).toBe('Вт')
    expect(formatLocalWeekday('2026-12-09')).toBe('Ср')
  })
})
