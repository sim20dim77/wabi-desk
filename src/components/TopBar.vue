<script setup lang="ts">
import { computed } from 'vue'

import { formatCityClock, formatCityDate } from '@/lib/format'

const props = defineProps<{
  now: Date
  timeZone: string
}>()

const clock = computed(() => formatCityClock(props.now, props.timeZone))
const date = computed(() => formatCityDate(props.now, props.timeZone))
</script>

<template>
  <header class="topbar">
    <p class="topbar__label">
      <span class="topbar__dot" aria-hidden="true"></span>
      Погода сейчас
    </p>

    <p class="topbar__time">
      <time :datetime="now.toISOString()">{{ clock }}</time>
      <span class="topbar__sep" aria-hidden="true">/</span>
      <span>{{ date }}</span>
    </p>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;
}

.topbar__label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--ink);
}

.topbar__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
}

.topbar__time {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-variant-numeric: tabular-nums;
}

.topbar__time time {
  color: var(--ink);
}

.topbar__sep {
  color: var(--line);
}

@media (max-width: 720px) {
  .topbar {
    align-items: flex-start;
    flex-direction: column;
    gap: var(--space-2);
  }
}
</style>
