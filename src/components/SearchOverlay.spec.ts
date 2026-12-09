import { flushPromises, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import SearchOverlay from '@/components/SearchOverlay.vue'
import { SEARCH_DEBOUNCE_MS } from '@/composables/useCitySearch'
import { POPULAR_CITIES } from '@/data/cities'

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

const TOKYO_RESPONSE = {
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
}

describe('SearchOverlay', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>

  beforeEach(() => {
    vi.useFakeTimers()
    fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    }
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.removeAttribute('open')
    }
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  async function typeQuery(wrapper: ReturnType<typeof mount>, value: string) {
    await wrapper.get('input').setValue(value)
    await vi.advanceTimersByTimeAsync(SEARCH_DEBOUNCE_MS)
    await flushPromises()
  }

  it('shows popular cities and emits the chosen city', async () => {
    const wrapper = mount(SearchOverlay, { props: { open: false, favorites: [] } })
    const names = wrapper.findAll('.search__name').map((node) => node.text())

    expect(names).toEqual(POPULAR_CITIES.map((city) => city.name))

    await wrapper.findAll('.search__result')[2]?.trigger('click')

    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual(POPULAR_CITIES[2])
  })

  it('shows search results for a query and emits the chosen city', async () => {
    fetchMock.mockResolvedValue(jsonResponse(TOKYO_RESPONSE))
    const wrapper = mount(SearchOverlay, { props: { open: false, favorites: [] } })

    await typeQuery(wrapper, 'Токио')

    expect(wrapper.get('.search__section').text()).toBe('Результаты')
    expect(wrapper.findAll('.search__name').map((node) => node.text())).toEqual(['Токио'])

    await wrapper.get('.search__result').trigger('click')

    expect(wrapper.emitted('select')?.[0]?.[0]).toMatchObject({ id: 1850147, name: 'Токио' })
  })

  it('shows a not-found state for an empty result', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ generationtime_ms: 0.3 }))
    const wrapper = mount(SearchOverlay, { props: { open: false, favorites: [] } })

    await typeQuery(wrapper, 'абракадабра')

    expect(wrapper.get('.search__state-title').text()).toBe('Город не найден')
    expect(wrapper.get('.search__state-text').text()).toContain('другой запрос')
    expect(wrapper.find('.search__result').exists()).toBe(false)
  })

  it('shows a readable error with a retry that repeats the search', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    fetchMock.mockResolvedValueOnce(jsonResponse(TOKYO_RESPONSE))
    const wrapper = mount(SearchOverlay, { props: { open: false, favorites: [] } })

    await typeQuery(wrapper, 'Токио')

    expect(wrapper.get('.search__state-title').text()).toBe('Не удалось выполнить поиск')

    await wrapper.get('.search__retry').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.search__name').map((node) => node.text())).toEqual(['Токио'])
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('toggles a favorite from a result without choosing the city', async () => {
    fetchMock.mockResolvedValue(jsonResponse(TOKYO_RESPONSE))
    const wrapper = mount(SearchOverlay, {
      props: { open: false, favorites: [POPULAR_CITIES[0]] },
    })

    await typeQuery(wrapper, 'Токио')

    const star = wrapper.get('.search__row .favorite')
    expect(star.attributes('aria-pressed')).toBe('false')

    await star.trigger('click')

    expect(wrapper.emitted('toggleFavorite')?.[0]?.[0]).toMatchObject({ name: 'Токио' })
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('shows a saved city as pressed in the results', async () => {
    fetchMock.mockResolvedValue(jsonResponse(TOKYO_RESPONSE))
    const wrapper = mount(SearchOverlay, {
      props: { open: false, favorites: [{ ...POPULAR_CITIES[2] }] },
    })

    await typeQuery(wrapper, 'Токио')

    expect(wrapper.get('.search__row .favorite').attributes('aria-pressed')).toBe('true')
  })

  it('asks the parent to close from the close button', async () => {
    const wrapper = mount(SearchOverlay, { props: { open: true, favorites: [] } })
    await nextTick()

    await wrapper.get('.search__close').trigger('click')

    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
