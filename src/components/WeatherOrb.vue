<script setup lang="ts">
import { computed } from 'vue'

import WeatherGlyph from '@/components/WeatherGlyph.vue'
import { formatCoordinates } from '@/lib/format'
import { describeWeather } from '@/lib/weather-codes'
import type { City } from '@/types/city'

const props = defineProps<{
  city: City
  weatherCode: number
  isDay: boolean
}>()

const condition = computed(() => describeWeather(props.weatherCode))
const coordinates = computed(() => formatCoordinates(props.city.latitude, props.city.longitude))
</script>

<template>
  <figure class="orb-block">
    <svg class="orb" viewBox="0 0 520 520" fill="none" aria-hidden="true">
      <g class="orb__grid">
        <line x1="260" y1="0" x2="260" y2="520" />
        <line x1="0" y1="260" x2="520" y2="260" />
        <circle cx="260" cy="260" r="252" />
        <circle class="orb__dashed" cx="260" cy="260" r="194" />
        <ellipse
          class="orb__ellipse"
          cx="260"
          cy="260"
          rx="246"
          ry="138"
          transform="rotate(-24 260 260)"
        />
        <circle class="orb__marker" cx="379.4" cy="107.1" r="3.5" />
      </g>

      <g class="orb__ticks">
        <path d="M260 0v12M260 508v12M0 260h12M508 260h12" />
        <path
          d="m42 42 7 7m-7 0 7-7M471 42l7 7m-7 0 7-7M42 471l7 7m-7 0 7-7M471 471l7 7m-7 0 7-7"
        />
      </g>

      <circle class="orb__disc" cx="260" cy="260" r="132" />
      <circle class="orb__ring" cx="260" cy="260" r="118" />
      <circle class="orb__ring orb__ring--inner" cx="260" cy="260" r="104" />

      <g class="orb__glyph" transform="translate(260 260) scale(2.05) translate(-32 -32)">
        <WeatherGlyph :kind="condition.kind" :is-day="isDay" />
      </g>
    </svg>

    <figcaption class="orb__caption">
      <span>{{ coordinates }}</span>
      <span class="orb__index">{{ city.name }} / {{ city.countryCode ?? city.country }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.orb-block {
  width: min(100%, 468px);
  margin: 0;
  justify-self: center;
}

.orb {
  width: 100%;
  height: auto;
  overflow: visible;
}

.orb__grid {
  stroke: var(--line);
  stroke-width: 1;
}

.orb__grid line {
  opacity: 0.55;
}

.orb__dashed {
  stroke-dasharray: 1 8;
  opacity: 0.62;
}

.orb__ellipse {
  opacity: 0.6;
}

.orb__marker {
  fill: var(--accent);
  stroke: none;
}

.orb__ticks {
  stroke: var(--ink);
  stroke-width: 1;
  opacity: 0.42;
}

.orb__disc {
  fill: var(--accent);
}

.orb__ring {
  stroke: rgba(247, 246, 242, 0.3);
  stroke-width: 1;
}

.orb__ring--inner {
  stroke: rgba(247, 246, 242, 0.18);
  stroke-dasharray: 2 5;
}

.orb__glyph {
  color: var(--surface);
}

.orb__caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.13em;
  line-height: 1.4;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
}

.orb__index {
  color: var(--ink);
  white-space: nowrap;
}

@media (max-width: 1099px) {
  .orb-block {
    width: min(100%, 400px);
  }
}
</style>
