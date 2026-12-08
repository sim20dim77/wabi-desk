<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import AppSidebar from '@/components/AppSidebar.vue'
import CurrentWeather from '@/components/CurrentWeather.vue'
import TopBar from '@/components/TopBar.vue'
import WeatherStatus from '@/components/WeatherStatus.vue'
import { formatObservationTime } from '@/lib/format'
import { useCitiesStore } from '@/stores/cities'
import { useWeatherStore } from '@/stores/weather'

const cities = useCitiesStore()
const weather = useWeatherStore()

const now = ref(new Date())
let clockTimer: number | undefined

const observedTime = computed(() =>
  weather.forecast ? formatObservationTime(weather.forecast.current.time) : null,
)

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
})

function retry(): void {
  void weather.load(cities.currentCity)
}
</script>

<template>
  <div class="app">
    <AppSidebar :city="cities.currentCity" :now="now" />

    <main class="main">
      <TopBar :now="now" :time-zone="cities.currentCity.timezone" />

      <div class="main__content">
        <CurrentWeather
          v-if="weather.forecast"
          :city="cities.currentCity"
          :current="weather.forecast.current"
        />
        <WeatherStatus
          v-else
          :status="weather.status === 'error' ? 'error' : 'loading'"
          :city-name="cities.currentCity.name"
          :message="weather.errorMessage"
          @retry="retry"
        />
      </div>

      <footer class="main__footer">
        <span v-if="observedTime">Наблюдение {{ observedTime }}</span>
        <span v-else>Open-Meteo / Forecast</span>
        <span>ATLAS / 01</span>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  width: 100%;
  max-width: var(--content-max);
  min-height: 100vh;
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

@media (min-width: 1024px) and (max-width: 1279px) {
  .main {
    padding: var(--space-6) var(--space-7) var(--space-5);
  }
}

@media (max-width: 1023px) {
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

@media (max-width: 720px) {
  .main {
    padding: var(--space-5);
  }
}
</style>
