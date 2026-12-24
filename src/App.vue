<script setup lang="ts">
import { onMounted } from 'vue'

import { checkForAndroidUpdate } from '@/lib/appUpdate'
import { useSettingsStore } from '@/stores/settings'

useSettingsStore()

onMounted(() => {
  void checkForAndroidUpdate()
})
</script>

<template>
  <RouterView />
</template>
