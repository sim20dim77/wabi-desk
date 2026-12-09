<script setup lang="ts">
import { RotateCw } from 'lucide-vue-next'

defineProps<{
  message: string | null
}>()

const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <section class="stale" role="status" aria-live="polite">
    <div class="stale__copy">
      <p class="stale__title">Данные могут быть устаревшими</p>
      <p v-if="message" class="stale__message">{{ message }}</p>
    </div>

    <button type="button" class="stale__retry" @click="emit('retry')">
      <RotateCw :size="13" :stroke-width="1.6" aria-hidden="true" />
      Повторить
    </button>
  </section>
</template>

<style scoped>
.stale {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5);
  margin: var(--space-5) 0;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--line);
}

.stale__title {
  color: var(--accent-text);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;
}

.stale__message {
  margin-top: 4px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.stale__retry {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: var(--space-2);
  padding: 10px 16px;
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

.stale__retry:hover {
  background: var(--ink);
  color: var(--bg);
}
</style>
