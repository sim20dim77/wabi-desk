<script setup lang="ts">
import { ArrowUpRight, MapPin, Search, Settings, X } from 'lucide-vue-next'
import { computed } from 'vue'

import { citiesMatch } from '@/lib/cities'
import { formatTimezoneOffset } from '@/lib/format'
import type { City } from '@/types/city'

const props = defineProps<{
  city: City
  now: Date
  favorites: City[]
}>()

const emit = defineEmits<{
  search: []
  select: [city: City]
  remove: [city: City]
}>()

function isActive(favorite: City): boolean {
  return citiesMatch(favorite, props.city)
}

function favoriteIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}

const region = computed(() =>
  props.city.admin1 && props.city.admin1 !== props.city.name ? props.city.admin1 : null,
)

const location = computed(() => [region.value, props.city.country].filter(Boolean).join(' · '))

const compactCoordinates = computed(
  () => `${props.city.latitude.toFixed(4)}° / ${props.city.longitude.toFixed(4)}°`,
)

const timezoneOffset = computed(() => formatTimezoneOffset(props.now, props.city.timezone))
</script>

<template>
  <aside class="sidebar" aria-label="Текущий город и избранное">
    <div class="brand">
      <svg class="brand__mark" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <circle cx="14" cy="14" r="13" stroke="currentColor" stroke-opacity="0.35" />
        <path
          d="M14 0v28M0 14h28"
          stroke="currentColor"
          stroke-opacity="0.18"
          stroke-width="0.75"
        />
        <circle cx="14" cy="14" r="4" fill="var(--accent)" />
      </svg>
      <span class="brand__name">WABI DESK</span>
      <RouterLink class="brand__settings" to="/settings" aria-label="Настройки">
        <Settings :size="14" :stroke-width="1.5" aria-hidden="true" />
      </RouterLink>
    </div>
    <p class="brand__subtitle">Погодный атлас / 01</p>

    <div class="sidebar__body">
      <section class="section" aria-labelledby="current-city-heading">
        <div class="section__head">
          <span class="section__index">01</span>
          <h2 id="current-city-heading" class="section__title">Текущий город</h2>
          <MapPin class="section__icon" :size="13" :stroke-width="1.5" aria-hidden="true" />
        </div>

        <p class="city__name">{{ city.name }}</p>
        <p class="city__location">{{ location }}</p>

        <dl class="city__facts">
          <div class="city__fact">
            <dt>Координаты</dt>
            <dd class="city__fact-value">{{ compactCoordinates }}</dd>
          </div>
          <div class="city__fact">
            <dt>Часовой пояс</dt>
            <dd class="city__fact-value">
              {{ timezoneOffset }}
              <span class="city__fact-sub">{{ city.timezone }}</span>
            </dd>
          </div>
        </dl>
      </section>

      <section class="section" aria-labelledby="favorites-heading">
        <div class="section__head">
          <span class="section__index">02</span>
          <h2 id="favorites-heading" class="section__title">Избранное</h2>
        </div>

        <nav v-if="favorites.length > 0" aria-label="Избранные города">
          <ul class="favorites">
            <li v-for="(favorite, index) in favorites" :key="favorite.id" class="favorites__item">
              <button
                type="button"
                class="favorites__select"
                :aria-current="isActive(favorite) ? 'true' : undefined"
                @click="emit('select', favorite)"
              >
                <span class="favorites__index">{{ favoriteIndex(index) }}</span>
                <span class="favorites__name">{{ favorite.name }}</span>
              </button>
              <button
                type="button"
                class="favorites__remove"
                :aria-label="`Удалить из избранного: ${favorite.name}`"
                @click="emit('remove', favorite)"
              >
                <X :size="14" :stroke-width="1.5" aria-hidden="true" />
              </button>
            </li>
          </ul>
        </nav>

        <div v-else>
          <p class="empty__title">Пока пусто</p>
          <p class="empty__hint">Сохранённые города появятся здесь.</p>
          <button type="button" class="empty__action" @click="emit('search')">Найти город</button>
        </div>
      </section>
    </div>

    <button type="button" class="sidebar__search" @click="emit('search')">
      <Search :size="14" :stroke-width="1.5" aria-hidden="true" />
      <span>Найти город</span>
    </button>

    <footer class="sidebar__footer">
      <a class="source-link" href="https://open-meteo.com" target="_blank" rel="noreferrer">
        <span>Open-Meteo</span>
        <ArrowUpRight :size="12" :stroke-width="1.5" aria-hidden="true" />
      </a>
      <span>WABI DESK / 2026</span>
    </footer>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: var(--safe-area-inset-top, 0px);
  display: flex;
  flex-direction: column;
  height: var(--app-height);
  padding: var(--space-7) var(--space-6) var(--space-6);
  border-right: 1px solid var(--line);
  overflow-y: auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.brand__mark {
  width: 26px;
  height: 26px;
  color: var(--ink);
}

.brand__name {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 300;
  letter-spacing: 0.24em;
  line-height: 1;
}

.brand__settings {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -12px -12px -12px auto;
  color: var(--muted);
  transition: color var(--duration-fast) var(--ease-out);
}

.brand__settings:hover {
  color: var(--ink);
}

.brand__subtitle {
  margin-top: var(--space-3);
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.4;
  text-transform: uppercase;
}

.sidebar__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  margin-top: clamp(48px, 8vh, 82px);
}

.section__head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-5);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--line);
}

.section__index {
  color: var(--accent-text);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.08em;
  line-height: 1;
}

.section__title {
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.18em;
  line-height: 1.2;
  text-transform: uppercase;
}

.section__icon {
  margin-left: auto;
  color: var(--muted);
}

.city__name {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 300;
  letter-spacing: -0.04em;
  line-height: 1.05;
  overflow-wrap: anywhere;
}

.city__location {
  margin-top: 6px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.4;
}

.city__facts {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-top: var(--space-7);
}

.city__fact dt {
  margin-bottom: 3px;
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1.2;
  text-transform: uppercase;
}

.city__fact-value {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  line-height: 1.4;
}

.city__fact-sub {
  color: var(--muted);
  font-size: 10px;
  letter-spacing: 0.03em;
}

.empty__title {
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 300;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.empty__hint {
  margin-top: 6px;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.5;
}

.favorites {
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;
}

.favorites__item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border-bottom: 1px solid var(--line);
}

.favorites__select {
  display: flex;
  flex: 1;
  align-items: baseline;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-3) 0;
  text-align: left;
}

.favorites__index {
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.08em;
  font-variant-numeric: tabular-nums;
}

.favorites__name {
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 300;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  transition: color var(--duration-fast) var(--ease-out);
}

.favorites__select:hover .favorites__name {
  color: var(--accent-text);
}

.favorites__select[aria-current='true'] .favorites__index {
  color: var(--accent-text);
}

.favorites__select[aria-current='true'] .favorites__name::before {
  content: '';
  display: inline-block;
  width: 5px;
  height: 5px;
  margin-right: var(--space-2);
  border-radius: 50%;
  background: var(--accent);
  vertical-align: middle;
}

.favorites__remove {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -10px -10px -10px 0;
  color: var(--muted);
  transition: color var(--duration-fast) var(--ease-out);
}

.favorites__remove:hover {
  color: var(--accent-text);
}

.empty__action {
  margin-top: var(--space-4);
  padding-bottom: 4px;
  border-bottom: 1px solid var(--ink);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1.2;
  text-transform: uppercase;
  transition: color var(--duration-fast) var(--ease-out);
}

.empty__action:hover {
  color: var(--accent-text);
  border-color: var(--accent);
}

.sidebar__search {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: auto;
  padding: var(--space-4) 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.16em;
  line-height: 1;
  text-transform: uppercase;
  transition: color var(--duration-fast) var(--ease-out);
}

.sidebar__search:hover {
  color: var(--accent-text);
}

.sidebar__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  margin-top: var(--space-5);
  padding-top: var(--space-4);
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.12em;
  line-height: 1.4;
  text-transform: uppercase;
}

.source-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: color var(--duration-fast) var(--ease-out);
}

.source-link:hover {
  color: var(--accent-text);
}

@media (max-width: 1099px) {
  .sidebar {
    position: static;
    height: auto;
    padding: var(--space-6);
    border-right: 0;
    border-bottom: 1px solid var(--line);
    overflow: visible;
  }

  .sidebar__body {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-6);
    margin-top: var(--space-6);
  }

  .sidebar__footer {
    margin-top: var(--space-6);
  }

  .favorites {
    flex-direction: row;
    gap: var(--space-6);
    overflow-x: auto;
  }

  .favorites__item {
    flex: 0 0 auto;
    border-bottom: 0;
  }
}

@media (max-width: 767px) {
  .sidebar__body {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
