<script setup lang="ts">
import { RotateCw } from 'lucide-vue-next'

const props = defineProps<{
  status: 'loading' | 'error'
  cityName: string
  message?: string | null
}>()

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <section
    class="status"
    :class="`status--${props.status}`"
    :role="props.status === 'error' ? 'alert' : 'status'"
  >
    <div class="status__art" aria-hidden="true">
      <span v-if="props.status === 'loading'" class="status__orbit"></span>
      <svg v-else class="status__cross" viewBox="0 0 32 32" fill="none">
        <line x1="16" y1="4" x2="16" y2="28" />
        <line x1="4" y1="16" x2="28" y2="16" />
      </svg>
      <span class="status__core"></span>
    </div>

    <p class="status__kicker">
      {{ props.status === 'error' ? 'Сбой соединения' : 'Загрузка данных' }}
    </p>

    <h1 class="status__title">
      {{ props.status === 'error' ? 'Не удалось загрузить погоду' : 'Смотрим на небо' }}
    </h1>

    <p class="status__message">
      {{
        props.status === 'error'
          ? props.message
          : `Загружаем текущую погоду и прогноз: ${props.cityName}.`
      }}
    </p>

    <button
      v-if="props.status === 'error'"
      class="status__retry"
      type="button"
      @click="emit('retry')"
    >
      <RotateCw :size="14" :stroke-width="1.6" aria-hidden="true" />
      Повторить
    </button>
  </section>
</template>

<style scoped>
.status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: calc(100vh - 240px);
  padding: var(--space-8) 0;
}

.status__art {
  position: relative;
  width: 104px;
  height: 104px;
  margin-bottom: var(--space-7);
  border: 1px solid var(--line);
  border-radius: 50%;
}

.status__art::after {
  content: '';
  position: absolute;
  inset: 14px;
  border: 1px dashed var(--line);
  border-radius: 50%;
}

.status__orbit {
  position: absolute;
  inset: -1px;
  border: 1px solid transparent;
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: orbit 1.7s linear infinite;
}

.status__core {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  transform: translate(-50%, -50%);
}

.status__cross {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 30px;
  height: 30px;
  stroke: var(--accent);
  stroke-width: 1;
  transform: translate(-50%, -50%);
}

.status__kicker {
  margin-bottom: var(--space-3);
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;
}

.status--error .status__kicker {
  color: var(--accent-text);
}

.status__title {
  max-width: 620px;
  font-family: var(--font-display);
  font-size: clamp(34px, 4vw, 54px);
  font-weight: 200;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.status__message {
  max-width: 430px;
  margin-top: var(--space-4);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.65;
}

.status__retry {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
  padding: 12px 20px;
  border: 1px solid var(--ink);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1;
  text-transform: uppercase;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.status__retry:hover {
  background: var(--ink);
  color: var(--bg);
}

@keyframes orbit {
  to {
    transform: rotate(360deg);
  }
}
</style>
