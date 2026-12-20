import { expect, test } from '@playwright/test'

import { mockOpenMeteo } from './mocks'

test.describe('workspace', () => {
  test('shows the clock and the weather of the last city chosen in the weather app', async ({
    page,
  }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await page.getByRole('button', { name: 'Найти город' }).first().click()
    await page.getByRole('textbox', { name: 'Название города' }).fill('Токио')
    await page.locator('.search__result', { hasText: 'Токио' }).click()
    await expect(page.locator('.current__name')).toContainText('Токио')

    await page.getByRole('link', { name: 'Рабочее пространство' }).click()

    await expect(page).toHaveURL('/')
    await expect(page.locator('.clock__time')).toHaveText(/^\d{2}:\d{2}:\d{2}$/)
    await expect(page.locator('.clock__date')).not.toBeEmpty()

    const weatherButton = page.getByRole('link', { name: /Погода в городе Токио/ })
    await expect(weatherButton).toContainText('+9°')
    await expect(weatherButton).toContainText('Токио')
  })

  test('the weather button opens the weather app', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/')

    await expect(page.getByRole('link', { name: /Погода в городе Москва/ })).toContainText('+21°')

    await page.getByRole('link', { name: /Погода в городе Москва/ }).click()

    await expect(page).toHaveURL('/weather')
    await expect(page.locator('.current__temperature')).toContainText('+21')
  })
})
