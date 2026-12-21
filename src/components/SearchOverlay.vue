<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'

import FavoriteButton from '@/components/FavoriteButton.vue'
import { useCitySearch } from '@/composables/useCitySearch'
import { formatCoordinates } from '@/lib/format'
import { isFavoriteCity } from '@/lib/cities'
import type { City } from '@/types/city'

const props = defineProps<{
  open: boolean
  favorites: City[]
}>()

const emit = defineEmits<{
  close: []
  select: [city: City]
  toggleFavorite: [city: City]
}>()

const { query, results, status, error, isPopular, retry, reset } = useCitySearch()

const dialog = ref<HTMLDialogElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

const hint = computed(() => (query.value.trim().length === 1 ? 'Введите минимум 2 символа' : ''))

const liveMessage = computed(() => {
  if (isPopular.value) return ''
  if (status.value === 'loading') return 'Ищем города'
  if (status.value === 'error') return 'Не удалось выполнить поиск'
  if (results.value.length === 0) return 'Город не найден'
  return `Найдено городов: ${results.value.length}`
})

watch(
  () => props.open,
  (open) => {
    if (open) {
      dialog.value?.showModal()
      input.value?.focus()
      return
    }

    reset()
    dialog.value?.close()
  },
)

function onNativeClose(): void {
  if (props.open) emit('close')
}

function onBackdropClick(event: MouseEvent): void {
  if (event.target === dialog.value) emit('close')
}

function retrySearch(): void {
  retry()
  input.value?.focus()
}

function isFavorite(city: City): boolean {
  return isFavoriteCity(props.favorites, city)
}

function placeLabel(city: City): string {
  const region = city.admin1 && city.admin1 !== city.name ? city.admin1 : null
  return [region, city.country].filter(Boolean).join(' · ')
}
</script>

<template>
  <dialog
    ref="dialog"
    class="search"
    aria-labelledby="search-title"
    @close="onNativeClose"
    @click="onBackdropClick"
  >
    <div class="search__panel">
      <header class="search__top">
        <p class="search__brand">WABI DESK</p>
        <button
          type="button"
          class="search__close"
          aria-label="Закрыть поиск"
          @click="emit('close')"
        >
          <X :size="20" :stroke-width="1.3" aria-hidden="true" />
        </button>
      </header>

      <div class="search__head">
        <p class="search__eyebrow">Поиск</p>
        <h2 id="search-title" class="search__title">Город</h2>
      </div>

      <label class="search__field">
        <span class="visually-hidden">Название города</span>
        <input
          ref="input"
          v-model="query"
          class="search__input"
          type="text"
          autocomplete="off"
          spellcheck="false"
          placeholder="Например, Токио"
        />
      </label>
      <p class="search__hint">{{ hint }}</p>

      <section class="search__results" aria-labelledby="search-results-title">
        <h3 id="search-results-title" class="search__section">
          {{ isPopular ? 'Популярные города' : 'Результаты' }}
        </h3>
        <p class="visually-hidden" aria-live="polite">{{ liveMessage }}</p>

        <div v-if="status === 'loading'" class="search__skeleton" aria-hidden="true">
          <span v-for="row in 3" :key="row" class="search__skeleton-row"></span>
        </div>

        <div v-else-if="status === 'error'" class="search__state">
          <p class="search__state-title">Не удалось выполнить поиск</p>
          <p class="search__state-text">{{ error }}</p>
          <button type="button" class="search__retry" @click="retrySearch">Повторить</button>
        </div>

        <div v-else-if="!isPopular && results.length === 0" class="search__state">
          <p class="search__state-title">Город не найден</p>
          <p class="search__state-text">Проверьте название или попробуйте другой запрос.</p>
        </div>

        <ul v-else class="search__list">
          <li v-for="city in results" :key="city.id" class="search__row">
            <button type="button" class="search__result" @click="emit('select', city)">
              <span class="search__name">{{ city.name }}</span>
              <span class="search__place">{{ placeLabel(city) }}</span>
              <span class="search__coords">
                {{ formatCoordinates(city.latitude, city.longitude) }}
              </span>
            </button>
            <FavoriteButton
              :pressed="isFavorite(city)"
              :city-name="city.name"
              @toggle="emit('toggleFavorite', city)"
            />
          </li>
        </ul>
      </section>
    </div>
  </dialog>
</template>

<style scoped>
.search {
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: var(--bg);
  color: var(--ink);
  overflow-y: auto;
}

.search::backdrop {
  background: var(--bg);
}

.search[open] .search__panel {
  animation: search-in var(--duration-base) var(--ease-out) both;
}

.search__panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 880px);
  min-height: 100%;
  margin: 0 auto;
  padding: var(--space-6) var(--space-7) var(--space-7);
}

.search__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--line);
}

.search__brand {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 300;
  letter-spacing: 0.24em;
  line-height: 1;
}

.search__close {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -10px -10px -10px 0;
  color: var(--ink);
  transition: color var(--duration-fast) var(--ease-out);
}

.search__close:hover {
  color: var(--accent-text);
}

.search__head {
  margin-top: clamp(32px, 8vh, 88px);
}

.search__eyebrow {
  color: var(--accent-text);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-transform: uppercase;
}

.search__title {
  margin-top: var(--space-2);
  font-family: var(--font-display);
  font-size: clamp(56px, 8vw, 104px);
  font-weight: 200;
  letter-spacing: -0.05em;
  line-height: 1;
}

.search__field {
  display: block;
  margin-top: var(--space-7);
}

.search__input {
  display: block;
  width: 100%;
  padding: 12px 0 14px;
  border: 0;
  border-bottom: 1px solid var(--ink);
  border-radius: 0;
  background: transparent;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: clamp(24px, 3vw, 36px);
  font-weight: 300;
  letter-spacing: -0.03em;
}

.search__input::placeholder {
  color: var(--muted);
}

.search__input:focus-visible {
  outline: none;
  border-bottom: 2px solid var(--accent);
}

.search__hint {
  min-height: 1.4em;
  margin-top: var(--space-2);
  color: var(--muted);
  font-size: 12px;
}

.search__section {
  margin-top: var(--space-5);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.2;
  text-transform: uppercase;
}

.search__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.search__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border-bottom: 1px solid var(--line);
}

.search__result {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: baseline;
  gap: 4px var(--space-4);
  min-width: 0;
  padding: var(--space-4) 0;
  text-align: left;
}

.search__name {
  grid-column: 1;
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 300;
  letter-spacing: -0.03em;
  line-height: 1.15;
  overflow-wrap: anywhere;
  transition: color var(--duration-fast) var(--ease-out);
}

.search__result:hover .search__name {
  color: var(--accent-text);
}

.search__place {
  grid-column: 1;
  color: var(--muted);
  font-size: 12px;
}

.search__coords {
  grid-column: 2;
  grid-row: 1 / span 2;
  align-self: center;
  color: var(--muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  text-align: right;
}

.search__skeleton {
  display: grid;
  gap: var(--space-4);
  padding-top: var(--space-4);
}

.search__skeleton-row {
  height: 44px;
  background: var(--line);
  animation: search-pulse 1.4s ease-in-out infinite;
}

.search__state {
  padding: var(--space-6) 0;
}

.search__state-title {
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 300;
  letter-spacing: -0.03em;
  line-height: 1.15;
}

.search__state-text {
  max-width: 430px;
  margin-top: var(--space-3);
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.search__retry {
  display: inline-flex;
  align-items: center;
  margin-top: var(--space-5);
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

.search__retry:hover {
  background: var(--ink);
  color: var(--bg);
}

@keyframes search-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes search-pulse {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 0.7;
  }
}

@media (max-width: 767px) {
  .search__panel {
    padding: var(--space-5);
  }

  .search__name {
    font-size: 22px;
  }
}
</style>

<style>
body:has(.search[open]) {
  overflow: hidden;
}
</style>
