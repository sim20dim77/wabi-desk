<script setup lang="ts">
import WeatherButton from '@/components/WeatherButton.vue'
import WorkspaceClock from '@/components/WorkspaceClock.vue'
</script>

<template>
  <main class="workspace">
    <h1 class="visually-hidden">Рабочее пространство</h1>

    <WorkspaceClock />

    <div class="workspace__weather">
      <WeatherButton />
    </div>
  </main>
</template>

<style scoped>
.workspace {
  position: relative;
  display: grid;
  place-items: center;
  min-height: var(--app-height);
  padding: var(--space-6);
}

.workspace__weather {
  position: absolute;
  top: var(--space-6);
  right: var(--space-6);
}

@media (max-width: 767px) {
  .workspace {
    padding: var(--space-5);
  }

  .workspace__weather {
    top: var(--space-5);
    right: var(--space-5);
  }
}
</style>
