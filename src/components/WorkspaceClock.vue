<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { formatCityDate, formatClockWithSeconds } from '@/lib/format'

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
const now = ref(new Date())
let clockTimer: number | undefined

const clock = computed(() => formatClockWithSeconds(now.value, timeZone))
const date = computed(() => formatCityDate(now.value, timeZone))

onMounted(() => {
  clockTimer = window.setInterval(() => {
    now.value = new Date()
  }, 1_000)
})

onBeforeUnmount(() => {
  if (clockTimer !== undefined) window.clearInterval(clockTimer)
})
</script>

<template>
  <div class="clock">
    <time class="clock__time" :datetime="now.toISOString()">{{ clock }}</time>
    <p class="clock__date">{{ date }}</p>
  </div>
</template>

<style scoped>
.clock {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  text-align: center;
}

.clock__time {
  font-family: var(--font-display);
  font-size: clamp(88px, 14vw, 200px);
  font-variant-numeric: tabular-nums;
  font-weight: 200;
  letter-spacing: -0.06em;
  line-height: 0.85;
}

.clock__date {
  color: var(--muted);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

@media (max-width: 767px) {
  .clock__time {
    font-size: clamp(56px, 19vw, 96px);
  }

  .clock__date {
    letter-spacing: 0.12em;
  }
}
</style>
