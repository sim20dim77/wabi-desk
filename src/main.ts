import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/inter/index.css'

import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'

import App from '@/App.vue'
import { router } from '@/router'

import '@/styles/tokens.css'
import '@/styles/base.css'

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

createApp(App).use(pinia).use(router).mount('#app')
