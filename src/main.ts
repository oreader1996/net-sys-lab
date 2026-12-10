import { createApp } from 'vue'
import App from './App.vue'
import { localeKey } from './composables/useI18n'
import { tcpLesson } from './curriculum'
import { localizedPath, resolveLocalePath } from './i18n/locale'
import './styles/global.css'

const { locale, pathname } = resolveLocalePath(location.pathname)
if (pathname === '/' && tcpLesson.sections.some(section => `#${section.id}` === location.hash)) {
  location.replace(`${localizedPath(tcpLesson.path, locale)}${location.search}${location.hash}`)
} else {
  document.documentElement.lang = locale
  createApp(App).provide(localeKey, locale).mount('#app')
}
