import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { beforeEach, describe, expect, it } from 'vitest'

import SettingsView from '@/views/SettingsView.vue'

describe('SettingsView', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.removeAttribute('style')
  })

  function mountView() {
    const pinia = createPinia()
    pinia.use(piniaPluginPersistedstate)
    setActivePinia(pinia)
    return mount(SettingsView, {
      global: { plugins: [pinia], stubs: { RouterLink: RouterLinkStub } },
    })
  }

  it('shows all six themes and marks the current one', () => {
    const wrapper = mountView()
    const cards = wrapper.findAll('.theme-card')

    expect(cards).toHaveLength(6)
    expect(wrapper.get('.theme-card[aria-pressed="true"]').text()).toContain('Тёплая бумага')
  })

  it('switches the theme when a card is clicked', async () => {
    const wrapper = mountView()

    await wrapper.findAll('.theme-card')[1]?.trigger('click')

    expect(wrapper.get('.theme-card[aria-pressed="true"]').text()).toContain('Ночное небо')
    expect(document.documentElement.style.getPropertyValue('--bg')).toBe('#14161c')
  })
})
