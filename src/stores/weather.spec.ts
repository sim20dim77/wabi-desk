import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_CITY } from '@/stores/cities'
import { useWeatherStore } from '@/stores/weather'
import { forecastFixture } from '@/test/forecast-fixture'

function stubFetch(): ReturnType<typeof vi.fn<typeof fetch>> {
  const mock = vi.fn<typeof fetch>()
  vi.stubGlobal('fetch', mock)
  return mock
}

describe('weather store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads the forecast and reports success', async () => {
    const fetchMock = stubFetch()
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify(forecastFixture), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    )

    const store = useWeatherStore()
    await store.load(DEFAULT_CITY)

    expect(store.status).toBe('success')
    expect(store.forecast).toEqual(forecastFixture)
    expect(store.errorMessage).toBeNull()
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
})
