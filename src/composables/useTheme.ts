import { ref, watch, watchEffect } from 'vue'
import { readStored, writeStored } from '@/utils/storage'

const accentKey = 'netsys-lab:accent'
const accentOptions = ['blue', 'purple', 'teal', 'rose'] as const

export function useTheme() {
  const key = 'netsys-lab:theme'
  const saved = readStored(key)
  const dark = ref(saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches))
  const savedAccent = readStored(accentKey)
  const accent = ref(accentOptions.find(option => option === savedAccent) ?? 'blue')

  watchEffect(() => {
    document.documentElement.dataset.theme = dark.value ? 'dark' : 'light'
  })
  watchEffect(() => {
    document.documentElement.dataset.accent = accent.value
  })
  watch(accent, value => writeStored(accentKey, value))

  function toggleTheme() {
    dark.value = !dark.value
    writeStored(key, dark.value ? 'dark' : 'light')
  }

  return { dark, toggleTheme, accent, accentOptions }
}
