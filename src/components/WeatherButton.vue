<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'

import { formatTemperature } from '@/lib/format'
import { useCitiesStore } from '@/stores/cities'
import { useWeatherStore } from '@/stores/weather'

const REFRESH_INTERVAL = 10 * 60_000

const cities = useCitiesStore()
const weather = useWeatherStore()
let refreshTimer: number | undefined

const temperature = computed(() => {
  const value = weather.forecast?.current.temperature_2m
  return value === undefined ? '—' : formatTemperature(value, true)
})

const ariaLabel = computed(
  () =>
    `Погода в городе ${cities.currentCity.name}: ${temperature.value}. Открыть приложение погоды`,
)

onMounted(() => {
  void weather.load(cities.currentCity)
  refreshTimer = window.setInterval(() => {
    void weather.load(cities.currentCity)
  }, REFRESH_INTERVAL)
})

onBeforeUnmount(() => {
  if (refreshTimer !== undefined) window.clearInterval(refreshTimer)
  weather.cancel()
})
</script>

<template>
  <RouterLink to="/weather" class="weather-button" :aria-label="ariaLabel">
    <span class="weather-button__temperature">{{ temperature }}</span>
    <span class="weather-button__city">{{ cities.currentCity.name }}</span>
  </RouterLink>
</template>

<style scoped>
.weather-button {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-1);
  padding: var(--space-2) 0;
  transition: color var(--duration-fast) var(--ease-out);
}

.weather-button__temperature {
  font-family: var(--font-display);
  font-size: 40px;
  font-variant-numeric: tabular-nums;
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1;
}

.weather-button__city {
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.weather-button:hover {
  color: var(--accent-text);
}

.weather-button:hover .weather-button__city {
  color: var(--ink);
}
</style>
