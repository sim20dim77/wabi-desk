import { expect, test } from '@playwright/test'

import { mockOpenMeteo } from './mocks'

test.describe('documentation screenshots', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-09T10:00:00+03:00'))
    await mockOpenMeteo(page)
  })

  test('dashboard', async ({ page }) => {
    await page.goto('/weather')

    await expect(page.locator('.daily__row')).toHaveCount(7)
    await page.screenshot({ path: 'docs/dashboard.png', fullPage: true, animations: 'disabled' })
  })

  test('city search', async ({ page }) => {
    await page.goto('/weather')

    await page.getByRole('button', { name: 'Найти город' }).first().click()
    await page.getByRole('textbox', { name: 'Название города' }).fill('Токио')
    await expect(page.locator('.search__name', { hasText: 'Токио' })).toBeVisible()

    await page.screenshot({ path: 'docs/search.png', animations: 'disabled' })
  })
})
