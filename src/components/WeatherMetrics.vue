<script setup lang="ts">
import { computed } from 'vue'

import { formatLocalTime, formatWindDirection } from '@/lib/format'
import type { TodaySummary } from '@/lib/forecast-view'
import type { CurrentWeather } from '@/types/forecast'

const props = defineProps<{
  current: CurrentWeather
  today: TodaySummary
}>()

interface Metric {
  label: string
  value: string
  unit?: string
  note?: string
}

const metrics = computed<Metric[]>(() => [
  {
    label: 'Ветер',
    value: String(Math.round(props.current.wind_speed_10m)),
    unit: 'км/ч',
    note: formatWindDirection(props.current.wind_direction_10m),
  },
  {
    label: 'Влажность',
    value: String(Math.round(props.current.relative_humidity_2m)),
    unit: '%',
  },
  {
    label: 'Давление',
    value: String(Math.round(props.current.pressure_msl)),
    unit: 'гПа',
  },
  {
    label: 'УФ-индекс',
    value: props.today.uvIndexMax === null ? '—' : String(Math.round(props.today.uvIndexMax)),
    note: 'максимум за день',
  },
  {
    label: 'Восход',
    value: formatLocalTime(props.today.sunrise),
  },
  {
    label: 'Закат',
    value: formatLocalTime(props.today.sunset),
  },
])
</script>

<template>
  <section class="details" aria-label="Подробности текущей погоды">
    <dl class="details__grid">
      <div v-for="metric in metrics" :key="metric.label" class="details__item">
        <dt class="details__label">{{ metric.label }}</dt>
        <dd class="details__value">
          <span>{{ metric.value }}</span>
          <span v-if="metric.unit" class="details__unit">{{ metric.unit }}</span>
          <span v-if="metric.note" class="details__note">{{ metric.note }}</span>
        </dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.details {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.details__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: var(--line);
}

.details__item {
  min-width: 0;
  padding: var(--space-5);
  background: var(--bg);
}

.details__label {
  margin-bottom: var(--space-3);
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.2;
  text-transform: uppercase;
}

.details__value {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  font-family: var(--font-display);
  font-size: clamp(24px, 2.2vw, 34px);
  font-weight: 300;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1;
}

.details__unit {
  color: var(--muted);
  font-family: var(--font-text);
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.04em;
}

.details__note {
  margin-left: auto;
  color: var(--accent-text);
  font-family: var(--font-text);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
}

@media (max-width: 767px) {
  .details__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
