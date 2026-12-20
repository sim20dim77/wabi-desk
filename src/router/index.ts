import { createRouter, createWebHistory } from 'vue-router'

import WeatherView from '@/views/WeatherView.vue'
import WorkspaceView from '@/views/WorkspaceView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'workspace', component: WorkspaceView },
    { path: '/weather', name: 'weather', component: WeatherView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})
