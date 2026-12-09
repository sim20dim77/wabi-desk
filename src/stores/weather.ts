import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'

import { fetchForecast } from '@/api/forecast'
import { ApiError, type ApiErrorReason } from '@/api/http'
import { citiesMatch } from '@/lib/cities'
import { isAbortError } from '@/lib/errors'
import type { City } from '@/types/city'
import type { ForecastResponse } from '@/types/forecast'

export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error'

const ERROR_MESSAGES: Record<ApiErrorReason, string> = {
  network:
    'Не удалось связаться с сервисом погоды. Проверьте подключение к сети и попробуйте ещё раз.',
  http: 'Сервис погоды временно недоступен. Попробуйте ещё раз через минуту.',
  'invalid-response': 'Сервис вернул неожиданный ответ. Попробуйте обновить данные ещё раз.',
}

export const useWeatherStore = defineStore('weather', () => {
  const status = ref<WeatherStatus>('idle')
  const forecast = shallowRef<ForecastResponse | null>(null)
  const forecastCity = shallowRef<City | null>(null)
  const updatedAt = shallowRef<Date | null>(null)
  const errorMessage = ref<string | null>(null)

  let activeRequest = 0
  let controller: AbortController | null = null

  async function load(city: City): Promise<void> {
    activeRequest += 1
    const requestId = activeRequest

    controller?.abort()
    controller = new AbortController()

    const keepData = forecastCity.value !== null && citiesMatch(forecastCity.value, city)

    status.value = 'loading'
    errorMessage.value = null

    if (!keepData) {
      forecast.value = null
      forecastCity.value = null
      updatedAt.value = null
    }

    try {
      const data = await fetchForecast(city, controller.signal)

      if (requestId !== activeRequest) return

      forecast.value = data
      forecastCity.value = city
      updatedAt.value = new Date()
      status.value = 'success'
    } catch (error) {
      if (requestId !== activeRequest || isAbortError(error)) return

      errorMessage.value =
        error instanceof ApiError ? ERROR_MESSAGES[error.reason] : ERROR_MESSAGES.network
      status.value = 'error'
    }
  }

  function cancel(): void {
    activeRequest += 1
    controller?.abort()
    controller = null

    if (status.value === 'loading') status.value = 'idle'
  }

  return {
    status,
    forecast,
    updatedAt,
    errorMessage,
    load,
    cancel,
  }
})
