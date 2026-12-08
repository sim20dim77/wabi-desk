<script setup lang="ts">
import { computed } from 'vue'

import { formatWindDirection } from '@/lib/format'
import type { CurrentWeather } from '@/types/forecast'

const props = defineProps<{
  current: CurrentWeather
}>()

interface Metric {
  label: string
  value: string
  unit: string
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
    label: 'Облачность',
    value: String(Math.round(props.current.cloud_cover)),
    unit: '%',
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
          <span class="details__unit">{{ metric.unit }}</span>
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
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.details__item {
  padding: var(--space-5) var(--space-5) var(--space-5) 0;
}

.details__item + .details__item {
  padding-left: var(--space-5);
  border-left: 1px solid var(--line);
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
  color: var(--accent);
  font-family: var(--font-text);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
}

@media (max-width: 720px) {
  .details__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .details__item:nth-child(3) {
    padding-left: 0;
    border-top: 1px solid var(--line);
    border-left: 0;
  }

  .details__item:nth-child(4) {
    border-top: 1px solid var(--line);
  }
}
</style>
