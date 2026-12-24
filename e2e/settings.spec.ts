import { expect, test } from '@playwright/test'

import { mockOpenMeteo } from './mocks'

test.describe('settings', () => {
  test('the theme switch recolors the app and survives a reload', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await page.getByRole('link', { name: 'Настройки' }).click()
    await expect(page).toHaveURL('/settings')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Настройки')

    await page.getByRole('button', { name: /Ночное небо/ }).click()

    await expect(page.getByRole('button', { name: /Ночное небо/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(20, 22, 28)')

    await page.reload()
    await expect(page.getByRole('button', { name: /Ночное небо/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(20, 22, 28)')

    await page.getByRole('link', { name: 'Погода' }).click()
    await expect(page).toHaveURL('/weather')
    await expect(page.locator('.current__temperature')).toContainText('+21')
  })
})
