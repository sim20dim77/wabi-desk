import { describe, expect, it } from 'vitest'

import {
  buildForecastView,
  selectDailyRows,
  selectHourlyWindow,
} from '@/lib/forecast-view'
import { forecastFixture } from '@/test/forecast-fixture'

describe('selectHourlyWindow', () => {
  it('starts with the current hour and returns 24 points', () => {
    const points = selectHourlyWindow(forecastFixture.hourly, '2026-12-08T14:00')

    expect(points).toHaveLength(24)
    expect(points[0]?.time).toBe('2026-12-08T14:00')
  })

  it('keeps the current hour when the observation time has minutes', () => {
    const points = selectHourlyWindow(forecastFixture.hourly, '2026-12-08T14:15')

    expect(points[0]?.time).toBe('2026-12-08T14:00')
  })

  it('crosses midnight without shifting local times', () => {
    const points = selectHourlyWindow(forecastFixture.hourly, '2026-12-08T20:00')

    expect(points[0]?.time).toBe('2026-12-08T20:00')
    expect(points[23]?.time).toBe('2026-12-09T19:00')
  })

  it('returns an empty window when the current hour is outside the forecast', () => {
    expect(selectHourlyWindow(forecastFixture.hourly, '2030-01-01T00:00')).toEqual([])
  })
})

describe('selectDailyRows', () => {
  it('normalizes temperature ranges across the whole week', () => {
    const rows = selectDailyRows(forecastFixture.daily)

    expect(rows).toHaveLength(7)
    expect(rows[0]?.rangeStart).toBeCloseTo(0)
    expect(rows[0]?.rangeWidth).toBeCloseTo(60)
    expect(rows[6]?.rangeStart).toBeCloseTo(40)
    expect(rows[6]?.rangeStart + (rows[6]?.rangeWidth ?? 0)).toBeCloseTo(100)
  })

  it('does not divide by zero when every day has the same range', () => {
    const rows = selectDailyRows({
      ...forecastFixture.daily,
      temperature_2m_min: forecastFixture.daily.temperature_2m_min.map(() => 5),
      temperature_2m_max: forecastFixture.daily.temperature_2m_max.map(() => 5),
    })

    expect(rows[0]?.rangeWidth).toBe(0)
  })
})

describe('buildForecastView', () => {
  it('keeps a missing UV index as null instead of zero', () => {
    const daily = structuredClone(forecastFixture.daily)
    daily.uv_index_max[0] = null

    expect(buildForecastView({ ...forecastFixture, daily }).today.uvIndexMax).toBeNull()
  })

  it('summarizes today from the first daily entry', () => {
    const view = buildForecastView(forecastFixture)

    expect(view.today).toEqual({
      min: 12,
      max: 21,
      uvIndexMax: 2.6,
      sunrise: '2026-12-08T08:45',
      sunset: '2026-12-08T16:55',
    })
    expect(view.hourly).toHaveLength(24)
    expect(view.daily).toHaveLength(7)
  })
})
