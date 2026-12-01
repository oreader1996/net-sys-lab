import { createApp } from 'vue'
import App from './App.vue'
import { localeKey } from './composables/useI18n'
import { resolveLocalePath } from './i18n/locale'
import './styles/global.css'

const { locale } = resolveLocalePath(location.pathname)
document.documentElement.lang = locale
createApp(App).provide(localeKey, locale).mount('#app')
