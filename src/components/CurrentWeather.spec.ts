import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import CurrentWeather from '@/components/CurrentWeather.vue'
import { buildForecastView } from '@/lib/forecast-view'
import { DEFAULT_CITY } from '@/data/cities'
import { forecastFixture } from '@/test/forecast-fixture'

describe('CurrentWeather', () => {
  function mountCurrentWeather(
    overrides: Partial<typeof forecastFixture.current> = {},
  ) {
    const view = buildForecastView(forecastFixture)

    return mount(CurrentWeather, {
      props: {
        city: DEFAULT_CITY,
        current: { ...view.current, ...overrides },
        today: view.today,
        favorite: false,
      },
    })
  }

  it('renders the temperature, condition and apparent temperature', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('.current__temperature').text()).toBe('+21°')
    expect(wrapper.get('.current__condition').text()).toBe('Почти ясно')
    expect(wrapper.get('.current__feels').text()).toBe('Ощущается как +20°')
  })

  it('renders the day range from the daily summary', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('.current__range').text()).toBe('Макс. +21° · Мин. +12°')
  })

  it('renders a negative temperature with a true minus sign', () => {
    const wrapper = mountCurrentWeather({ temperature_2m: -5.2, apparent_temperature: -8.1 })

    expect(wrapper.get('.current__temperature').text()).toBe('\u22125°')
    expect(wrapper.get('.current__feels').text()).toBe('Ощущается как \u22128°')
    expect(wrapper.get('h1').attributes('aria-label')).toBe(
      'Текущая температура: минус 5 градусов',
    )
  })

  it('provides an accessible name for the big temperature', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('h1').attributes('aria-label')).toBe('Текущая температура: 21 градус')
  })

  it('renders the current weather details and the daily summary', () => {
    const wrapper = mountCurrentWeather()
    const values = wrapper.findAll('.details__value').map((node) => node.text())

    expect(values).toHaveLength(6)
    expect(values[0]).toContain('12')
    expect(values[0]).toContain('км/ч')
    expect(values[0]).toContain('СВ')
    expect(values[1]).toContain('68')
    expect(values[2]).toContain('1012')
    expect(values[2]).toContain('гПа')
    expect(values[3]).toContain('3')
    expect(values[4]).toContain('08:45')
    expect(values[5]).toContain('16:55')
  })

  it('shows the favorite toggle with its pressed state', () => {
    const wrapper = mountCurrentWeather()
    const toggle = wrapper.get('.favorite')

    expect(toggle.attributes('aria-label')).toBe('Избранное: Москва')
    expect(toggle.attributes('aria-pressed')).toBe('false')
  })

  it('emits toggleFavorite when the favorite toggle is pressed', async () => {
    const wrapper = mountCurrentWeather()

    await wrapper.get('.favorite').trigger('click')

    expect(wrapper.emitted('toggleFavorite')).toHaveLength(1)
  })

  it('marks the favorite toggle as pressed for a saved city', () => {
    const wrapper = mount(CurrentWeather, {
      props: {
        city: DEFAULT_CITY,
        current: forecastFixture.current,
        today: buildForecastView(forecastFixture).today,
        favorite: true,
      },
    })

    expect(wrapper.get('.favorite').attributes('aria-pressed')).toBe('true')
  })

  it('shows a dash instead of a missing UV index', () => {
    const view = buildForecastView(forecastFixture)
    const wrapper = mount(CurrentWeather, {
      props: {
        city: DEFAULT_CITY,
        current: view.current,
        today: { ...view.today, uvIndexMax: null },
        favorite: false,
      },
    })
    const uv = wrapper.findAll('.details__item').find((item) => item.text().includes('УФ'))

    expect(uv?.get('.details__value').text()).toContain('—')
  })

  it('shows the city coordinates under the orb', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('.orb__caption').text()).toContain('55.7558° с. ш.')
    expect(wrapper.get('.orb__caption').text()).toContain('37.6173° в. д.')
  })
})
