import type { Page } from '@playwright/test'

import { forecastFixture } from '../src/test/forecast-fixture'
import type { ForecastResponse } from '../src/types/forecast'

const CORS_HEADERS = { 'Access-Control-Allow-Origin': '*' }

const TOKYO_LATITUDE = 35.6895

const TOKYO_FORECAST: ForecastResponse = {
  ...forecastFixture,
  timezone: 'Asia/Tokyo',
  current: {
    ...forecastFixture.current,
    temperature_2m: 9.4,
    apparent_temperature: 7.9,
    weather_code: 3,
  },
}

const TOKYO_GEOCODING = {
  id: 1850147,
  name: 'Токио',
  latitude: TOKYO_LATITUDE,
  longitude: 139.6917,
  country: 'Япония',
  country_code: 'JP',
  admin1: 'Токио',
  timezone: 'Asia/Tokyo',
}

export interface MockedOpenMeteo {
  externalRequests: string[]
}

export async function mockOpenMeteo(page: Page): Promise<MockedOpenMeteo> {
  const externalRequests: string[] = []

  await page.route(/^https?:\/\/(?!localhost)/, (route) => {
    externalRequests.push(route.request().url())
    return route.abort()
  })

  await page.route(/api\.open-meteo\.com\/v1\/forecast/, (route) => {
    const latitude = Number(new URL(route.request().url()).searchParams.get('latitude'))
    const body = latitude === TOKYO_LATITUDE ? TOKYO_FORECAST : forecastFixture

    return route.fulfill({ json: body, headers: CORS_HEADERS })
  })

  await page.route(/geocoding-api\.open-meteo\.com\/v1\/search/, (route) => {
    const name = new URL(route.request().url()).searchParams.get('name')
    const results = name === 'Токио' ? [TOKYO_GEOCODING] : []

    return route.fulfill({
      json: results.length > 0 ? { results } : { generationtime_ms: 0.4 },
      headers: CORS_HEADERS,
    })
  })

  return { externalRequests }
}
