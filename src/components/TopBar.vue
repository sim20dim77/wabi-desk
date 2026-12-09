<script setup lang="ts">
import { RotateCw, Search } from 'lucide-vue-next'
import { computed } from 'vue'

import { formatCityClock, formatCityDate } from '@/lib/format'

const props = defineProps<{
  now: Date
  timeZone: string
  updatedAt: Date | null
  refreshing: boolean
}>()

const emit = defineEmits<{
  refresh: []
  search: []
}>()

const clock = computed(() => formatCityClock(props.now, props.timeZone))
const date = computed(() => formatCityDate(props.now, props.timeZone))
const updatedClock = computed(() =>
  props.updatedAt ? formatCityClock(props.updatedAt, props.timeZone) : null,
)
</script>

<template>
  <header class="topbar">
    <p class="topbar__label">
      <span class="topbar__dot" aria-hidden="true"></span>
      Погода сейчас
    </p>

    <div class="topbar__actions">
      <p class="topbar__time">
        <time :datetime="now.toISOString()">{{ clock }}</time>
        <span class="topbar__sep" aria-hidden="true">/</span>
        <span>{{ date }}</span>
      </p>

      <p v-if="updatedClock" class="topbar__updated">Обновлено в {{ updatedClock }}</p>

      <button
        type="button"
        class="topbar__icon"
        aria-label="Найти город"
        @click="emit('search')"
      >
        <Search :size="14" :stroke-width="1.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        class="topbar__icon"
        aria-label="Обновить погоду"
        :aria-busy="refreshing"
        :disabled="refreshing"
        @click="emit('refresh')"
      >
        <RotateCw
          :size="14"
          :stroke-width="1.5"
          :class="{ 'topbar__spin': refreshing }"
          aria-hidden="true"
        />
      </button>
      <span class="visually-hidden" role="status">{{ refreshing ? 'Обновляем погоду' : '' }}</span>
    </div>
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

.topbar__actions {
  display: flex;
  align-items: center;
  gap: var(--space-5);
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

.topbar__updated {
  font-variant-numeric: tabular-nums;
}

.topbar__icon {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -12px -12px -12px 0;
  color: var(--muted);
  transition: color var(--duration-fast) var(--ease-out);
}

.topbar__icon:hover:not(:disabled) {
  color: var(--ink);
}

.topbar__icon:disabled {
  cursor: progress;
  color: var(--accent-text);
}

.topbar__spin {
  animation: topbar-spin 900ms linear infinite;
}

@keyframes topbar-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 767px) {
  .topbar {
    align-items: flex-start;
    flex-direction: column;
    gap: var(--space-2);
  }

  .topbar__actions {
    flex-wrap: wrap;
  }
}
</style>
