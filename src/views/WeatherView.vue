<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import AppSidebar from '@/components/AppSidebar.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import DailyForecast from '@/components/DailyForecast.vue'
import HourlyForecast from '@/components/HourlyForecast.vue'
import SearchOverlay from '@/components/SearchOverlay.vue'
import StaleNotice from '@/components/StaleNotice.vue'
import TopBar from '@/components/TopBar.vue'
import WeatherStatus from '@/components/WeatherStatus.vue'
import { formatLocalTime } from '@/lib/format'
import { buildForecastView } from '@/lib/forecast-view'
import { useCitiesStore } from '@/stores/cities'
import { useWeatherStore } from '@/stores/weather'
import type { City } from '@/types/city'

const cities = useCitiesStore()
const weather = useWeatherStore()

const now = ref(new Date())
const searchOpen = ref(false)
let clockTimer: number | undefined

const view = computed(() => (weather.forecast ? buildForecastView(weather.forecast) : null))

const observedTime = computed(() => (view.value ? formatLocalTime(view.value.current.time) : null))

watch(
  () => cities.currentCity,
  (city) => {
    void weather.load(city)
  },
  { immediate: true },
)

onMounted(() => {
  clockTimer = window.setInterval(() => {
    now.value = new Date()
  }, 30_000)
})

onBeforeUnmount(() => {
  if (clockTimer !== undefined) window.clearInterval(clockTimer)
  weather.cancel()
})

function reload(): void {
  void weather.load(cities.currentCity)
}

function chooseCity(city: City): void {
  cities.setCurrentCity(city)
  searchOpen.value = false
}
</script>

<template>
  <div class="app">
    <AppSidebar
      :city="cities.currentCity"
      :now="now"
      :favorites="cities.favorites"
      @search="searchOpen = true"
      @select="cities.setCurrentCity"
      @remove="cities.removeFavorite"
    />

    <main class="main">
      <TopBar
        :now="now"
        :time-zone="cities.currentCity.timezone"
        :updated-at="weather.updatedAt"
        :refreshing="weather.status === 'loading'"
        @refresh="reload"
        @search="searchOpen = true"
      />

      <div class="main__content" :aria-busy="weather.status === 'loading'">
        <template v-if="view">
          <StaleNotice
            v-if="weather.status === 'error'"
            :message="weather.errorMessage"
            @retry="reload"
          />
          <CurrentWeather
            :city="cities.currentCity"
            :current="view.current"
            :today="view.today"
            :favorite="cities.isFavorite(cities.currentCity)"
            @toggle-favorite="cities.toggleFavorite(cities.currentCity)"
          />
          <HourlyForecast :items="view.hourly" />
          <DailyForecast :days="view.daily" />
        </template>
        <WeatherStatus
          v-else
          :status="weather.status === 'error' ? 'error' : 'loading'"
          :city-name="cities.currentCity.name"
          :message="weather.errorMessage"
          @retry="reload"
        />
      </div>

      <footer class="main__footer">
        <span v-if="observedTime">Наблюдение {{ observedTime }}</span>
        <span v-else>Open-Meteo / Forecast</span>
        <RouterLink class="main__link" to="/">Рабочее пространство</RouterLink>
        <span>WABI DESK / 01</span>
      </footer>
    </main>

    <SearchOverlay
      :open="searchOpen"
      :favorites="cities.favorites"
      @close="searchOpen = false"
      @select="chooseCity"
      @toggle-favorite="cities.toggleFavorite"
    />
  </div>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  width: 100%;
  max-width: var(--content-max);
  min-height: var(--app-height);
  margin: 0 auto;
}

.main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: var(--space-7) var(--space-8) var(--space-6);
}

.main__content {
  display: flex;
  flex: 1;
  flex-direction: column;
}

.main__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 9px;
  font-weight: 500;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}

.main__link {
  transition: color var(--duration-fast) var(--ease-out);
}

.main__link:hover {
  color: var(--ink);
}

@media (min-width: 1100px) and (max-width: 1279px) {
  .main {
    padding: var(--space-6) var(--space-7) var(--space-5);
  }
}

@media (max-width: 1099px) {
  .app {
    grid-template-columns: minmax(0, 1fr);
  }

  .main {
    padding: var(--space-6);
  }

  .main__content {
    min-height: 420px;
  }
}

@media (max-width: 767px) {
  .main {
    padding: var(--space-5);
  }
}
</style>
