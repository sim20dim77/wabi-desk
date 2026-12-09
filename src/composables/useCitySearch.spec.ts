import { flushPromises } from '@vue/test-utils'
import { effectScope, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { POPULAR_CITIES } from '@/data/cities'
import { SEARCH_DEBOUNCE_MS, useCitySearch } from '@/composables/useCitySearch'

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function tokyoResponse(): Response {
  return jsonResponse({
    results: [
      {
        id: 1850147,
        name: 'Токио',
        latitude: 35.6895,
        longitude: 139.6917,
        country: 'Япония',
        timezone: 'Asia/Tokyo',
      },
    ],
  })
}

function tverResponse(): Response {
  return jsonResponse({
    results: [{ id: 2, name: 'Тверь', latitude: 56.8587, longitude: 35.9176 }],
  })
}

describe('useCitySearch', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>
  let stopScope: () => void

  function setup() {
    const scope = effectScope()
    const search = scope.run(() => useCitySearch())
    if (!search) throw new Error('Search composable was not created')
    stopScope = () => scope.stop()
    return search
  }

  beforeEach(() => {
    vi.useFakeTimers()
    fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    stopScope?.()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('shows popular cities for an empty query without searching', async () => {
    const search = setup()

    expect(search.isPopular.value).toBe(true)
    expect(search.results.value).toEqual(POPULAR_CITIES)

    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('ignores short queries and waits for the debounce before searching', async () => {
    const search = setup()
    fetchMock.mockResolvedValue(tokyoResponse())

    search.query.value = 'Т'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)

    expect(fetchMock).not.toHaveBeenCalled()
    expect(search.results.value).toEqual(POPULAR_CITIES)

    search.query.value = 'То'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS - 1)

    expect(fetchMock).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(search.results.value[0]?.name).toBe('Токио')
    expect(search.status.value).toBe('success')
  })

  it('ignores an outdated response that arrives after a newer search', async () => {
    const search = setup()
    let resolveFirst: (response: Response) => void = () => undefined
    fetchMock.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveFirst = resolve
        }),
    )
    fetchMock.mockResolvedValueOnce(tokyoResponse())

    search.query.value = 'Тве'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)

    search.query.value = 'Токио'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)
    await flushPromises()

    resolveFirst(tverResponse())
    await flushPromises()

    expect(search.results.value[0]?.name).toBe('Токио')
  })

  it('reports a network error and retries the same query', async () => {
    const search = setup()
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    fetchMock.mockResolvedValueOnce(tokyoResponse())

    search.query.value = 'Токио'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)
    await flushPromises()

    expect(search.status.value).toBe('error')
    expect(search.error.value).toContain('Проверьте подключение')

    search.retry()
    await flushPromises()

    expect(search.status.value).toBe('success')
    expect(search.results.value[0]?.name).toBe('Токио')
  })

  it('returns to popular cities after reset', async () => {
    const search = setup()
    fetchMock.mockResolvedValue(tokyoResponse())

    search.query.value = 'Токио'
    await nextTick()
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)
    await flushPromises()

    search.reset()
    await nextTick()

    expect(search.query.value).toBe('')
    expect(search.isPopular.value).toBe(true)
    expect(search.results.value).toEqual(POPULAR_CITIES)
    expect(search.status.value).toBe('idle')
  })
})
