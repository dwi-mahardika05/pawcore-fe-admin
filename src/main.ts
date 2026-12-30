import '@fontsource-variable/outfit'
// App styles last so they override vendor CSS
import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { initRTL } from './composables/useRTL'
import { i18n, loadTexts } from './i18n'

initRTL()

const app = createApp(App).use(router).use(i18n)
loadTexts(i18n.global.locale.value).finally(() => app.mount('#app'))
