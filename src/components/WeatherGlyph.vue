<script setup lang="ts">
import type { WeatherKind } from '@/lib/weather-codes'

defineProps<{
  kind: WeatherKind
  isDay: boolean
}>()

const cloudPath =
  'M16 43h27a8.5 8.5 0 0 0 .8-16.96A13.5 13.5 0 0 0 17.5 28.6 7.5 7.5 0 0 0 16 43Z'

const rainDrops = [22, 32, 42]
const snowFlakes = [22, 32, 42]
</script>

<template>
  <g
    class="weather-glyph"
    fill="none"
    stroke="currentColor"
    stroke-width="1.2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="kind === 'clear'">
      <template v-if="isDay">
        <circle cx="32" cy="32" r="9.5" />
        <line x1="32" y1="11" x2="32" y2="16" />
        <line x1="32" y1="48" x2="32" y2="53" />
        <line x1="11" y1="32" x2="16" y2="32" />
        <line x1="48" y1="32" x2="53" y2="32" />
        <line x1="17.2" y1="17.2" x2="20.7" y2="20.7" />
        <line x1="43.3" y1="43.3" x2="46.8" y2="46.8" />
        <line x1="46.8" y1="17.2" x2="43.3" y2="20.7" />
        <line x1="20.7" y1="43.3" x2="17.2" y2="46.8" />
      </template>
      <template v-else>
        <path d="M40.5 16.2a16.5 16.5 0 1 0 6.1 29.6 14.8 14.8 0 0 1-6.1-29.6Z" />
        <line x1="15" y1="18" x2="15" y2="20" />
        <line x1="14" y1="19" x2="16" y2="19" />
        <line x1="49" y1="12" x2="49" y2="14" />
        <line x1="48" y1="13" x2="50" y2="13" />
      </template>
    </template>

    <template v-else-if="kind === 'partly'">
      <template v-if="isDay">
        <circle cx="24" cy="23" r="6" />
        <line x1="24" y1="11.5" x2="24" y2="14.5" />
        <line x1="24" y1="31.5" x2="24" y2="34.5" />
        <line x1="12.5" y1="23" x2="15.5" y2="23" />
        <line x1="32.5" y1="23" x2="35.5" y2="23" />
        <line x1="16" y1="15" x2="18.1" y2="17.1" />
        <line x1="29.9" y1="28.9" x2="32" y2="31" />
        <line x1="32" y1="15" x2="29.9" y2="17.1" />
      </template>
      <template v-else>
        <path d="M31 12.5a11.5 11.5 0 1 0 4.3 20.7A10.3 10.3 0 0 1 31 12.5Z" />
        <line x1="45" y1="15" x2="45" y2="17" />
        <line x1="44" y1="16" x2="46" y2="16" />
      </template>
      <path :d="cloudPath" />
    </template>

    <template v-else-if="kind === 'cloudy'">
      <path
        d="M22 33h23a7.5 7.5 0 0 0 .7-14.96A12 12 0 0 0 23.3 20.2 6.6 6.6 0 0 0 22 33Z"
        opacity="0.55"
      />
      <path :d="cloudPath" />
    </template>

    <template v-else-if="kind === 'fog'">
      <path d="M17 25h30" />
      <path d="M13 34h38" />
      <path d="M19 43h26" />
    </template>

    <template v-else-if="kind === 'drizzle'">
      <path :d="cloudPath" />
      <line x1="24" y1="49" x2="22.5" y2="53" />
      <line x1="36" y1="49" x2="34.5" y2="53" />
    </template>

    <template v-else-if="kind === 'rain'">
      <path :d="cloudPath" />
      <line
        v-for="x in rainDrops"
        :key="x"
        :x1="x + 1"
        y1="48"
        :x2="x - 1"
        y2="54"
      />
    </template>

    <template v-else-if="kind === 'snow'">
      <path :d="cloudPath" />
      <g v-for="x in snowFlakes" :key="x" :transform="`translate(${x} 51)`">
        <line x1="-3" y1="0" x2="3" y2="0" />
        <line x1="0" y1="-3" x2="0" y2="3" />
        <line x1="-2.1" y1="-2.1" x2="2.1" y2="2.1" />
        <line x1="2.1" y1="-2.1" x2="-2.1" y2="2.1" />
      </g>
    </template>

    <template v-else-if="kind === 'storm'">
      <path :d="cloudPath" />
      <path d="M33 47.5 28.5 55h5l-1.5 5 6.5-8h-5l2.5-4.5Z" />
    </template>
  </g>
</template>
