import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import CurrentWeather from '@/components/CurrentWeather.vue'
import { DEFAULT_CITY } from '@/stores/cities'
import { forecastFixture } from '@/test/forecast-fixture'

describe('CurrentWeather', () => {
  function mountCurrentWeather() {
    return mount(CurrentWeather, {
      props: {
        city: DEFAULT_CITY,
        current: forecastFixture.current,
      },
    })
  }

  it('renders the temperature, condition and apparent temperature', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('.current__temperature').text()).toBe('+21°')
    expect(wrapper.get('.current__condition').text()).toBe('Почти ясно')
    expect(wrapper.get('.current__feels').text()).toBe('Ощущается как +20°')
  })

  it('provides an accessible name for the big temperature', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('h1').attributes('aria-label')).toBe('Текущая температура: 21 градус')
  })

  it('renders the four current weather metrics', () => {
    const wrapper = mountCurrentWeather()
    const values = wrapper.findAll('.details__value').map((node) => node.text())

    expect(values).toHaveLength(4)
    expect(values[0]).toContain('12')
    expect(values[0]).toContain('км/ч')
    expect(values[0]).toContain('СВ')
    expect(values[1]).toContain('68')
    expect(values[2]).toContain('1012')
    expect(values[2]).toContain('гПа')
    expect(values[3]).toContain('40')
  })

  it('shows the city coordinates under the orb', () => {
    const wrapper = mountCurrentWeather()

    expect(wrapper.get('.orb__caption').text()).toContain('55.7558° с. ш.')
    expect(wrapper.get('.orb__caption').text()).toContain('37.6173° в. д.')
  })
})
