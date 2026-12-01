export const defaultLocale = 'zh-CN'

export const locales = {
  'zh-CN': { label: '中文', prefix: '' },
  en: { label: 'English', prefix: '/en' },
} as const

export type Locale = keyof typeof locales
export const localeCodes = Object.keys(locales) as Locale[]
export type Localized<T> = Partial<Record<Exclude<Locale, typeof defaultLocale>, T>>

export function resolveLocalePath(path: string) {
  const normalized = path.replace(/\/{2,}/g, '/').replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  const locale = localeCodes.find(code => {
    const { prefix } = locales[code]
    return prefix && normalized.startsWith(`${prefix}/`)
  }) ?? defaultLocale

  return { locale, pathname: normalized.slice(locales[locale].prefix.length) }
}

export function localizedPath(pathname: string, locale: Locale) {
  return `${locales[locale].prefix}${pathname}`
}
