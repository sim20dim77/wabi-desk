<script setup lang="ts">
import { computed } from 'vue'

import FavoriteButton from '@/components/FavoriteButton.vue'
import WeatherMetrics from '@/components/WeatherMetrics.vue'
import WeatherOrb from '@/components/WeatherOrb.vue'
import { formatTemperature, formatTemperatureSpeech } from '@/lib/format'
import type { TodaySummary } from '@/lib/forecast-view'
import { describeWeather } from '@/lib/weather-codes'
import type { City } from '@/types/city'
import type { CurrentWeather } from '@/types/forecast'

const props = defineProps<{
  city: City
  current: CurrentWeather
  today: TodaySummary
  favorite: boolean
}>()

const emit = defineEmits<{
  toggleFavorite: []
}>()

const condition = computed(() => describeWeather(props.current.weather_code))
const isDay = computed(() => props.current.is_day === 1)
const temperatureValue = computed(() =>
  formatTemperature(props.current.temperature_2m, true).replace('°', ''),
)
const temperatureLabel = computed(
  () => `Текущая температура: ${formatTemperatureSpeech(props.current.temperature_2m)}`,
)
const feelsLike = computed(() => formatTemperature(props.current.apparent_temperature, true))
const range = computed(
  () =>
    `Макс. ${formatTemperature(props.today.max, true)} · Мин. ${formatTemperature(props.today.min, true)}`,
)
</script>

<template>
  <div class="current">
    <div class="current__hero">
      <div class="current__copy">
        <div class="current__meta">
          <span class="current__name">
            {{ city.name }}
            <FavoriteButton
              :pressed="favorite"
              :city-name="city.name"
              @toggle="emit('toggleFavorite')"
            />
          </span>
          <span>{{ city.country }}</span>
        </div>

        <h1 class="current__temperature" :aria-label="temperatureLabel">
          {{ temperatureValue }}<span class="current__degree" aria-hidden="true">°</span>
        </h1>

        <p class="current__condition">{{ condition.label }}</p>
        <p class="current__feels">Ощущается как {{ feelsLike }}</p>
        <p class="current__range">{{ range }}</p>
      </div>

      <WeatherOrb :city="city" :weather-code="current.weather_code" :is-day="isDay" />
    </div>

    <WeatherMetrics :current="current" :today="today" />
  </div>
</template>

<style scoped>
.current {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.current__hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 468px);
  gap: clamp(24px, 4vw, 68px);
  align-items: center;
  flex: 1;
  padding: clamp(36px, 7vh, 72px) 0 clamp(36px, 7vh, 64px);
}

.current__copy {
  min-width: 0;
  animation: current-in var(--duration-base) var(--ease-out) both;
}

.current__meta {
  display: flex;
  justify-content: space-between;
  gap: var(--space-4);
  width: min(100%, 280px);
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.2;
  text-transform: uppercase;
}

.current__name {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.current__temperature {
  margin-top: clamp(18px, 3.5vh, 34px);
  font-family: var(--font-display);
  font-size: clamp(128px, 15.8vw, 228px);
  font-weight: 200;
  letter-spacing: -0.07em;
  line-height: 0.8;
  white-space: nowrap;
}

.current__degree {
  display: inline-block;
  font-size: 0.3em;
  font-weight: 300;
  letter-spacing: 0;
  line-height: 1;
  vertical-align: 0.78em;
}

.current__condition {
  margin-top: clamp(20px, 3.5vh, 34px);
  font-family: var(--font-display);
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 300;
  letter-spacing: -0.025em;
  line-height: 1.15;
}

.current__feels {
  margin-top: var(--space-2);
  color: var(--muted);
  font-size: 13px;
  letter-spacing: 0.01em;
}

.current__range {
  margin-top: var(--space-3);
  color: var(--ink);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

@keyframes current-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (min-width: 1100px) and (max-width: 1279px) {
  .current__hero {
    grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
    gap: clamp(24px, 3vw, 40px);
    padding: var(--space-6) 0;
  }

  .current__temperature {
    font-size: clamp(128px, 13vw, 168px);
  }

  .current__condition {
    font-size: clamp(22px, 2.2vw, 26px);
  }
}

@media (max-width: 1099px) {
  .current__hero {
    grid-template-columns: minmax(0, 1fr);
    gap: clamp(28px, 5vw, 44px);
    padding: var(--space-7) 0;
  }

  .current__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .current__temperature {
    font-size: clamp(112px, 22vw, 188px);
  }
}

@media (max-width: 767px) {
  .current__meta {
    width: 100%;
  }

  .current__temperature {
    font-size: clamp(104px, 30vw, 148px);
  }
}
</style>
