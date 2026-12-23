<script setup lang="ts">
import { onMounted } from 'vue'

import { checkForAndroidUpdate } from '@/lib/appUpdate'

onMounted(() => {
  void checkForAndroidUpdate()
})
</script>

<template>
  <RouterView />
</template>
