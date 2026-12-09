<script setup lang="ts">
import WeatherGlyph from '@/components/WeatherGlyph.vue'
import { formatLocalTime, formatTemperature } from '@/lib/format'
import type { HourlyPoint } from '@/lib/forecast-view'
import { describeWeather } from '@/lib/weather-codes'

defineProps<{
  items: HourlyPoint[]
}>()
</script>

<template>
  <section class="hourly" aria-labelledby="hourly-heading">
    <h2 id="hourly-heading" class="hourly__title">Почасовой прогноз</h2>

    <ol class="hourly__list" tabindex="0" aria-labelledby="hourly-heading">
      <li
        v-for="(item, index) in items"
        :key="item.time"
        class="hourly__item"
        :class="{ 'hourly__item--now': index === 0 }"
      >
        <span class="hourly__time">{{ index === 0 ? 'Сейчас' : formatLocalTime(item.time) }}</span>
        <svg class="hourly__glyph" viewBox="0 0 64 64" aria-hidden="true">
          <WeatherGlyph :kind="describeWeather(item.weatherCode).kind" :is-day="item.isDay" />
        </svg>
        <span class="hourly__temp">{{ formatTemperature(item.temperature, true) }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.hourly {
  margin-top: var(--space-7);
}

.hourly__title {
  padding-bottom: var(--space-3);
  margin-bottom: var(--space-2);
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.2;
  text-transform: uppercase;
}

.hourly__list {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(80px, 1fr);
  margin: 0;
  padding: 0;
  overflow-x: auto;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
}

.hourly__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-3);
}

.hourly__item + .hourly__item {
  border-left: 1px solid var(--line);
}

.hourly__time {
  color: var(--muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}

.hourly__item--now .hourly__time {
  color: var(--accent-text);
  font-weight: 500;
}

.hourly__glyph {
  width: 40px;
  height: 40px;
  color: var(--ink);
}

.hourly__temp {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 300;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
</style>
