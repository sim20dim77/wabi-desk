import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_CITY } from '@/data/cities'
import { useWeatherStore } from '@/stores/weather'
import { forecastFixture } from '@/test/forecast-fixture'

function stubFetch(): ReturnType<typeof vi.fn<typeof fetch>> {
  const mock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', mock)
  return mock
}

function forecastResponse(): Response {
  return new Response(JSON.stringify(forecastFixture), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

const KAZAN = { ...DEFAULT_CITY, id: 1, name: 'Казань', latitude: 55.7963, longitude: 49.1088 }

describe('weather store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads the forecast and reports success', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(forecastResponse())

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)

    expect(store.status).toBe('success')
    expect(store.forecast).toEqual(forecastFixture)
    expect(store.errorMessage).toBeNull()
    expect(store.updatedAt).toBeInstanceOf(Date)
  })

  it('shows a Russian network error with a retry path', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)

    expect(store.status).toBe('error')
    expect(store.forecast).toBeNull()
    expect(store.errorMessage).toContain('Не удалось связаться с сервисом погоды')
  })

  it('maps an invalid response to a readable message', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ current: {}, hourly: {}, daily: {} }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)

    expect(store.status).toBe('error')
    expect(store.errorMessage).toContain('неожиданный ответ')
  })

  it('keeps the last forecast when refreshing the same city fails', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValueOnce(forecastResponse())
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)
    const updatedAt = store.updatedAt
    await store.load(DEFAULT_CITY)

    expect(store.status).toBe('error')
    expect(store.forecast).toEqual(forecastFixture)
    expect(store.updatedAt).toBe(updatedAt)
    expect(store.errorMessage).toContain('Не удалось связаться с сервисом погоды')
  })

  it('drops the previous city forecast when another city fails to load', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValueOnce(forecastResponse())
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)
    await store.load(KAZAN)

    expect(store.status).toBe('error')
    expect(store.forecast).toBeNull()
    expect(store.updatedAt).toBeNull()
  })

  it('ignores a late response from the previous city after switching', async () => {
    const fetchMock = stubFetch()
    let resolveFirst: (response: Response) => void = () => undefined
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        resolveFirst = resolve
      }),
    )
    const kazanForecast = {
      ...forecastFixture,
      current: { ...forecastFixture.current, temperature_2m: 5 },
    }
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(kazanForecast), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const store = useWeatherStore()
    const moscow = store.load(DEFAULT_CITY)
    await store.load(KAZAN)
    resolveFirst(forecastResponse())
    await moscow

    expect(store.forecast?.current.temperature_2m).toBe(5)
    expect(store.status).toBe('success')
  })

  it('ignores a response that arrives after cancel', async () => {
    const fetchMock = stubFetch()
    let resolveFetch: (response: Response) => void = () => undefined
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveFetch = resolve
      }),
    )

    const store = useWeatherStore()
    const pending = store.load(DEFAULT_CITY)
    store.cancel()
    resolveFetch(forecastResponse())
    await pending

    expect(store.status).toBe('idle')
    expect(store.forecast).toBeNull()
  })
})
