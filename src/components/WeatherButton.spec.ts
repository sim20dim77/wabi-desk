import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, type Pinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchForecast } from '@/api/forecast'
import WeatherButton from '@/components/WeatherButton.vue'
import { forecastFixture } from '@/test/forecast-fixture'

vi.mock('@/api/forecast', () => ({
  fetchForecast: vi.fn(),
}))

describe('WeatherButton', () => {
  let pinia: Pinia

  function mountButton() {
    return mount(WeatherButton, {
      global: {
        plugins: [pinia],
        stubs: { RouterLink: RouterLinkStub },
      },
    })
  }

  beforeEach(() => {
    pinia = createPinia()
    vi.mocked(fetchForecast).mockResolvedValue(forecastFixture)
  })

  it('shows a dash while the forecast is loading', () => {
    vi.mocked(fetchForecast).mockReturnValue(new Promise(() => {}))

    const wrapper = mountButton()

    expect(wrapper.get('.weather-button__temperature').text()).toBe('—')
  })

  it('shows the current temperature and the name of the current city', async () => {
    const wrapper = mountButton()
    await flushPromises()

    expect(wrapper.get('.weather-button__temperature').text()).toBe('+21°')
    expect(wrapper.get('.weather-button__city').text()).toBe('Москва')
  })

  it('links to the weather app', async () => {
    const wrapper = mountButton()
    await flushPromises()

    expect(wrapper.getComponent(RouterLinkStub).props('to')).toBe('/weather')
  })
})
