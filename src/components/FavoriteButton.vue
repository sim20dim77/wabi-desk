<script setup lang="ts">
import { Star } from 'lucide-vue-next'

defineProps<{
  pressed: boolean
  cityName: string
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    type="button"
    class="favorite"
    :class="{ 'favorite--pressed': pressed }"
    :aria-pressed="pressed"
    :aria-label="`Избранное: ${cityName}`"
    @click="emit('toggle')"
  >
    <Star
      :size="16"
      :stroke-width="1.4"
      :fill="pressed ? 'currentColor' : 'none'"
      aria-hidden="true"
    />
  </button>
</template>

<style scoped>
.favorite {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -12px;
  color: var(--muted);
  transition: color var(--duration-fast) var(--ease-out);
}

.favorite:hover {
  color: var(--ink);
}

.favorite--pressed {
  color: var(--accent-text);
}

.favorite--pressed:hover {
  color: var(--accent-text);
}
</style>
