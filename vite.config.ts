import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { buildPages } from './scripts/build-pages'

export default defineConfig({
  plugins: [vue(), tailwindcss(), buildPages()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
})
