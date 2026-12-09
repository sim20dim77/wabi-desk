import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import WeatherStatus from '@/components/WeatherStatus.vue'

describe('WeatherStatus', () => {
  it('announces the error with the Russian message and emits retry', async () => {
    const wrapper = mount(WeatherStatus, {
      props: {
        status: 'error',
        cityName: 'Москва',
        message: 'Не удалось связаться с сервисом погоды.',
      },
    })

    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.get('.status__message').text()).toBe(
      'Не удалось связаться с сервисом погоды.',
    )

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('shows a loading state without a retry button', () => {
    const wrapper = mount(WeatherStatus, {
      props: { status: 'loading', cityName: 'Москва', message: null },
    })

    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('button').exists()).toBe(false)
  })
})
