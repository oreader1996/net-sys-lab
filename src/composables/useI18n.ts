import { inject, type InjectionKey } from 'vue'
import { defaultLocale, type Locale } from '@/i18n/locale'
import { translate } from '@/i18n/messages'

export const localeKey: InjectionKey<Locale> = Symbol('locale')

export function useI18n() {
  const locale = inject(localeKey, defaultLocale)
  const t = (key: Parameters<typeof translate>[1], values?: Parameters<typeof translate>[2]) =>
    translate(locale, key, values)

  return { locale, t }
}
