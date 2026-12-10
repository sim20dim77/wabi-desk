<script setup lang="ts">
import WeatherGlyph from '@/components/WeatherGlyph.vue'
import { formatLocalWeekday, formatTemperature } from '@/lib/format'
import type { DailyRow } from '@/lib/forecast-view'
import { describeWeather } from '@/lib/weather-codes'

defineProps<{
  days: DailyRow[]
}>()
</script>

<template>
  <section class="daily" aria-labelledby="daily-heading">
    <h2 id="daily-heading" class="daily__title">Прогноз на 7 дней</h2>

    <ol class="daily__list">
      <li v-for="(day, index) in days" :key="day.date" class="daily__row">
        <span class="daily__day">{{ index === 0 ? 'Сегодня' : formatLocalWeekday(day.date) }}</span>
        <svg class="daily__glyph" viewBox="0 0 64 64" aria-hidden="true">
          <WeatherGlyph :kind="describeWeather(day.weatherCode).kind" :is-day="true" />
        </svg>
        <span class="daily__precip">
          <span class="visually-hidden">Вероятность осадков </span
          >{{ day.precipitationProbability }}%
        </span>
        <span class="daily__min">{{ formatTemperature(day.min, true) }}</span>
        <span class="daily__track" aria-hidden="true">
          <span
            class="daily__range"
            :style="{ left: `${day.rangeStart}%`, width: `${day.rangeWidth}%` }"
          ></span>
        </span>
        <span class="daily__max">{{ formatTemperature(day.max, true) }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.daily {
  margin-top: var(--space-7);
}

.daily__title {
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

.daily__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.daily__row {
  display: grid;
  grid-template-columns: 96px 36px 64px 44px minmax(120px, 1fr) 44px;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--line);
}

.daily__day {
  font-size: 14px;
  font-weight: 500;
}

.daily__glyph {
  width: 32px;
  height: 32px;
  color: var(--ink);
}

.daily__precip {
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.daily__min,
.daily__max {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 300;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.daily__min {
  color: var(--muted);
}

.daily__track {
  position: relative;
  height: 1px;
  background: var(--line);
}

.daily__range {
  position: absolute;
  top: -1px;
  height: 3px;
  background: var(--accent);
}

@media (max-width: 767px) {
  .daily__row {
    grid-template-columns: 88px 32px 1fr 48px 48px;
  }

  .daily__track {
    display: none;
  }
}
</style>
