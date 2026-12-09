import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import HourlyForecast from '@/components/HourlyForecast.vue'
import { buildForecastView } from '@/lib/forecast-view'
import { forecastFixture } from '@/test/forecast-fixture'

describe('HourlyForecast', () => {
  const items = buildForecastView(forecastFixture).hourly

  it('marks the first point as now and labels the rest by local hour', () => {
    const wrapper = mount(HourlyForecast, { props: { items } })
    const labels = wrapper.findAll('.hourly__time').map((node) => node.text())

    expect(wrapper.findAll('.hourly__item')).toHaveLength(24)
    expect(labels[0]).toBe('Сейчас')
    expect(labels[1]).toBe('15:00')
    expect(wrapper.get('.hourly__item--now').text()).toContain('Сейчас')
  })

  it('shows local hours from the API string without timezone shifts', () => {
    const wrapper = mount(HourlyForecast, {
      props: {
        items: [
          { time: '2026-12-08T23:00', temperature: -1.4, weatherCode: 0, isDay: false },
          { time: '2026-12-09T00:00', temperature: -2, weatherCode: 0, isDay: false },
        ],
      },
    })
    const labels = wrapper.findAll('.hourly__time').map((node) => node.text())

    expect(labels).toEqual(['Сейчас', '00:00'])
    expect(wrapper.findAll('.hourly__temp')[0]?.text()).toBe('\u22121°')
  })
})
