import { afterEach, describe, expect, it, vi } from 'vitest'

import { ApiError } from '@/api/http'
import { searchCities } from '@/api/geocoding'

function stubFetch(): ReturnType<typeof vi.fn<typeof fetch>> {
  const mock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', mock)
  return mock
}

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('searchCities', () => {
  it('requests Russian results limited to eight matches', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(jsonResponse({}))

    await searchCities('Токио')

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]))

    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search')
    expect(url.searchParams.get('name')).toBe('Токио')
    expect(url.searchParams.get('count')).toBe('8')
    expect(url.searchParams.get('language')).toBe('ru')
    expect(url.searchParams.get('format')).toBe('json')
  })

  it('maps geocoding results to cities', async () => {
    stubFetch().mockResolvedValue(
      jsonResponse({
        results: [
          {
            id: 1850147,
            name: 'Токио',
            latitude: 35.6895,
            longitude: 139.6917,
            country: 'Япония',
            country_code: 'JP',
            admin1: 'Токио',
            timezone: 'Asia/Tokyo',
          },
          { id: 2, name: 'Тверь', latitude: 56.8587, longitude: 35.9176 },
        ],
      }),
    )

    const cities = await searchCities('То')

    expect(cities).toEqual([
      {
        id: 1850147,
        name: 'Токио',
        country: 'Япония',
        countryCode: 'JP',
        admin1: 'Токио',
        latitude: 35.6895,
        longitude: 139.6917,
        timezone: 'Asia/Tokyo',
      },
      {
        id: 2,
        name: 'Тверь',
        country: '',
        countryCode: undefined,
        admin1: undefined,
        latitude: 56.8587,
        longitude: 35.9176,
        timezone: 'UTC',
      },
    ])
  })

  it('returns an empty list when the API has no results field', async () => {
    stubFetch().mockResolvedValue(jsonResponse({ generationtime_ms: 0.4 }))

    await expect(searchCities('абракадабра')).resolves.toEqual([])
  })

  it('rejects malformed results', async () => {
    stubFetch().mockResolvedValue(jsonResponse({ results: [{ name: 'Токио' }] }))

    await expect(searchCities('Токио')).rejects.toMatchObject({
      name: ApiError.name,
      reason: 'invalid-response',
    })
  })

  it('reports an HTTP failure', async () => {
    stubFetch().mockResolvedValue(new Response('', { status: 500 }))

    await expect(searchCities('Токио')).rejects.toMatchObject({
      name: ApiError.name,
      reason: 'http',
    })
  })
})
