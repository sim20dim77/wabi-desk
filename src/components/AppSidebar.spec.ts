import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AppSidebar from '@/components/AppSidebar.vue'
import { DEFAULT_CITY, POPULAR_CITIES } from '@/data/cities'

describe('AppSidebar favorites', () => {
  const LONDON = POPULAR_CITIES[1]
  const TOKYO = POPULAR_CITIES[2]

  function mountSidebar(favorites = [LONDON, TOKYO], city = TOKYO) {
    return mount(AppSidebar, {
      props: { city, now: new Date(), favorites },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
  }

  it('lists favorites in the saved order and marks the active city', () => {
    const wrapper = mountSidebar()
    const names = wrapper.findAll('.favorites__name').map((node) => node.text())
    const activeButtons = wrapper.findAll('[aria-current="true"]')

    expect(names).toEqual(['Лондон', 'Токио'])
    expect(activeButtons).toHaveLength(1)
    expect(activeButtons[0]?.text()).toContain('Токио')
  })

  it('emits select with the chosen favorite', async () => {
    const wrapper = mountSidebar()

    await wrapper.findAll('.favorites__select')[0]?.trigger('click')

    expect(wrapper.emitted('select')?.[0]?.[0]).toEqual(LONDON)
  })

  it('emits remove with a labelled delete button', async () => {
    const wrapper = mountSidebar()
    const remove = wrapper.get('[aria-label="Удалить из избранного: Лондон"]')

    await remove.trigger('click')

    expect(wrapper.emitted('remove')?.[0]?.[0]).toEqual(LONDON)
  })

  it('shows an empty state with a search action when nothing is saved', async () => {
    const wrapper = mountSidebar([], DEFAULT_CITY)

    expect(wrapper.find('.favorites').exists()).toBe(false)
    expect(wrapper.get('.empty__title').text()).toBe('Пока пусто')

    await wrapper.get('.empty__action').trigger('click')

    expect(wrapper.emitted('search')).toHaveLength(1)
  })
})
