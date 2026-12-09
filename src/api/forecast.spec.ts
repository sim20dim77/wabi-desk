import { afterEach, describe, expect, it, vi } from 'vitest'

import { fetchForecast } from '@/api/forecast'
import { ApiError } from '@/api/http'
import { DEFAULT_CITY } from '@/data/cities'
import { forecastFixture } from '@/test/forecast-fixture'

function stubFetch(): ReturnType<typeof vi.fn<typeof fetch>> {
  const mock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', mock)
  return mock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchForecast', () => {
  it('requests all forecast sections in metric units and the city timezone', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(forecastFixture), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const result = await fetchForecast(DEFAULT_CITY)

    expect(result).toEqual(forecastFixture)

    const request = fetchMock.mock.calls[0]
    const url = new URL(String(request?.[0]))
    const params = url.searchParams

    expect(params.get('latitude')).toBe('55.7558')
    expect(params.get('longitude')).toBe('37.6173')
    expect(params.get('timezone')).toBe('auto')
    expect(params.get('forecast_days')).toBe('7')
    expect(params.get('temperature_unit')).toBe('celsius')
    expect(params.get('wind_speed_unit')).toBe('kmh')
    expect(params.get('current')).toContain('temperature_2m')
    expect(params.get('hourly')).toContain('precipitation_probability')
    expect(params.get('daily')).toContain('temperature_2m_max')
    expect(params.get('daily')).toContain('uv_index_max')
  })

  it('reports an HTTP failure', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(new Response('', { status: 503 }))

    await expect(fetchForecast(DEFAULT_CITY)).rejects.toMatchObject({
      name: ApiError.name,
      reason: 'http',
    })
  })

  it('reports a network failure', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    await expect(fetchForecast(DEFAULT_CITY)).rejects.toMatchObject({
      name: ApiError.name,
      reason: 'network',
    })
  })

  it('accepts a missing UV index for a day', async () => {
    const fetchMock = stubFetch()
    const payload = structuredClone(forecastFixture)
    payload.daily.uv_index_max[0] = null
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const result = await fetchForecast(DEFAULT_CITY)

    expect(result.daily.uv_index_max[0]).toBeNull()
  })

  it('rejects an unexpected response shape', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ current: {}, hourly: {}, daily: {} }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    await expect(fetchForecast(DEFAULT_CITY)).rejects.toMatchObject({
      name: ApiError.name,
      reason: 'invalid-response',
    })
  })
})
