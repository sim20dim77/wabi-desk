import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import WorkspaceClock from '@/components/WorkspaceClock.vue'

describe('WorkspaceClock', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 8, 14, 5, 9))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders the device time with seconds and the date', () => {
    const wrapper = mount(WorkspaceClock)

    expect(wrapper.get('.clock__time').text()).toBe('14:05:09')
    expect(wrapper.get('.clock__date').text()).toBe('Вторник, 8 декабря')
  })

  it('updates the time every second', async () => {
    const wrapper = mount(WorkspaceClock)

    vi.advanceTimersByTime(1_000)
    await nextTick()

    expect(wrapper.get('.clock__time').text()).toBe('14:05:10')
  })
})
