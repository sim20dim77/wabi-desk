import { expect, test, type Page } from '@playwright/test'

import { mockOpenMeteo } from './mocks'

async function openSearch(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Найти город' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
}

async function selectFromSearch(page: Page, query: string, city: string): Promise<void> {
  await openSearch(page)
  await page.getByRole('textbox', { name: 'Название города' }).fill(query)

  const dialog = page.getByRole('dialog')
  await dialog.locator('.search__result', { hasText: city }).click()
  await expect(dialog).toBeHidden()
}

function favorites(page: Page) {
  return page.getByRole('navigation', { name: 'Избранные города' }).getByRole('listitem')
}

test.describe('WABI DESK weather', () => {
  test('a: first run shows Moscow weather with empty favorites and no external requests', async ({
    page,
  }) => {
    const { externalRequests } = await mockOpenMeteo(page)

    await page.goto('/weather')

    await expect(page.locator('.current__name')).toContainText('Москва')
    await expect(page.locator('.current__temperature')).toContainText('+21')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByText('Пока пусто')).toBeVisible()
    await expect(page.locator('.hourly__item')).toHaveCount(24)
    await expect(page.locator('.daily__row')).toHaveCount(7)
    expect(externalRequests).toEqual([])
  })

  test('b: a city picked from search is shown and kept after reload', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await selectFromSearch(page, 'Токио', 'Токио')

    await expect(page.locator('.current__name')).toContainText('Токио')
    await expect(page.locator('.current__temperature')).toContainText('+9')

    await page.reload()

    await expect(page.locator('.current__name')).toContainText('Токио')
    await expect(page.locator('.current__temperature')).toContainText('+9')
  })

  test('c: a city added to favorites is listed and kept after reload', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await selectFromSearch(page, 'Токио', 'Токио')
    await page.getByRole('button', { name: 'Избранное: Токио' }).click()

    await expect(favorites(page)).toHaveCount(1)
    await expect(favorites(page).first()).toContainText('Токио')

    await page.reload()

    await expect(favorites(page)).toHaveCount(1)
    await expect(favorites(page).first()).toContainText('Токио')
    await expect(favorites(page).first().getByRole('button').first()).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  test('d: switching between favorites is kept after reload', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await page.getByRole('button', { name: 'Избранное: Москва' }).click()
    await selectFromSearch(page, 'Токио', 'Токио')
    await page.getByRole('button', { name: 'Избранное: Токио' }).click()

    await favorites(page).filter({ hasText: 'Москва' }).getByRole('button').first().click()

    await expect(page.locator('.current__name')).toContainText('Москва')

    await page.reload()

    await expect(page.locator('.current__name')).toContainText('Москва')
    await expect(
      favorites(page).filter({ hasText: 'Москва' }).getByRole('button').first(),
    ).toHaveAttribute('aria-current', 'true')
  })

  test('e: removing a favorite is kept after reload', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await page.getByRole('button', { name: 'Избранное: Москва' }).click()
    await selectFromSearch(page, 'Токио', 'Токио')
    await page.getByRole('button', { name: 'Избранное: Токио' }).click()
    await expect(favorites(page)).toHaveCount(2)

    await page.getByRole('button', { name: 'Удалить из избранного: Москва' }).click()
    await expect(favorites(page)).toHaveCount(1)

    await page.reload()

    await expect(favorites(page)).toHaveCount(1)
    await expect(favorites(page).first()).toContainText('Токио')
    await expect(page.getByRole('button', { name: 'Удалить из избранного: Москва' })).toHaveCount(0)
  })

  test('f: a search without results shows a neutral state and no filters', async ({ page }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')

    await openSearch(page)
    await page.getByRole('textbox', { name: 'Название города' }).fill('абракадабра')

    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('.search__state-title')).toHaveText('Город не найден')
    await expect(dialog.getByText('Сбросить фильтры')).toHaveCount(0)
    await expect(dialog.getByText(/категори/i)).toHaveCount(0)
  })

  test('h: every visible button in the viewport receives a pointer click at its centre', async ({
    page,
  }) => {
    await mockOpenMeteo(page)
    await page.goto('/weather')
    await expect(page.locator('.current__range')).toBeVisible()

    const blocked = await page.evaluate(() =>
      [...document.querySelectorAll('button')]
        .filter((button) => button.getClientRects().length > 0)
        .filter((button) => {
          const rect = button.getBoundingClientRect()
          const inViewport =
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= window.innerHeight &&
            rect.right <= window.innerWidth
          if (!inViewport) return false

          const hit = document.elementFromPoint(
            rect.left + rect.width / 2,
            rect.top + rect.height / 2,
          )
          return !hit || !button.contains(hit)
        })
        .map((button) => button.getAttribute('aria-label') ?? button.textContent?.trim() ?? ''),
    )

    expect(blocked).toEqual([])
  })

  test('g: an API failure shows a Russian message and retry recovers the forecast', async ({
    page,
  }) => {
    await mockOpenMeteo(page)

    let failing = true
    await page.route(/api\.open-meteo\.com\/v1\/forecast/, (route) =>
      failing
        ? route.fulfill({ status: 503, headers: { 'Access-Control-Allow-Origin': '*' } })
        : route.fallback(),
    )

    await page.goto('/weather')

    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Не удалось загрузить погоду',
    )
    await expect(page.getByText('Сервис погоды временно недоступен')).toBeVisible()

    failing = false
    await page.getByRole('button', { name: 'Повторить' }).click()

    await expect(page.locator('.current__temperature')).toContainText('+21')
  })
})
