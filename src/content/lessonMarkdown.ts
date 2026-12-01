import { defaultLocale, type Locale } from '@/i18n/locale'

const markdown = import.meta.glob<string>('./**/*.md', { eager: true, query: '?raw', import: 'default' })

export function getLessonMarkdown(content: string, locale: Locale) {
  const translated = locale === defaultLocale ? undefined : markdown[`./${content}.${locale}.md`]
  return {
    text: translated ?? markdown[`./${content}.md`] ?? '',
    locale: translated === undefined ? defaultLocale : locale,
  }
}
