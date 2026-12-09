import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import DailyForecast from '@/components/DailyForecast.vue'
import { buildForecastView } from '@/lib/forecast-view'
import { forecastFixture } from '@/test/forecast-fixture'

describe('DailyForecast', () => {
  const days = buildForecastView(forecastFixture).daily

  it('renders seven days with today first and Russian weekdays after it', () => {
    const wrapper = mount(DailyForecast, { props: { days } })
    const names = wrapper.findAll('.daily__day').map((node) => node.text())

    expect(names).toHaveLength(7)
    expect(names[0]).toBe('Сегодня')
    expect(names[1]).toBe('Ср')
  })

  it('shows precipitation probability and the normalized temperature range', () => {
    const wrapper = mount(DailyForecast, { props: { days } })
    const firstRow = wrapper.findAll('.daily__row')[0]
    const range = firstRow?.get('.daily__range')

    expect(firstRow?.get('.daily__precip').text()).toContain('20%')
    expect(range?.attributes('style')).toContain('width: 60')
    expect(firstRow?.get('.daily__min').text()).toBe('+12°')
    expect(firstRow?.get('.daily__max').text()).toBe('+21°')
  })
})
