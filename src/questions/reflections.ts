import { defaultLocale, type Locale, type Localized } from '../i18n/locale'

export interface ReflectionQuestion {
  question: string
  furtherReading?: string
  translations?: Localized<Pick<ReflectionQuestion, 'question' | 'furtherReading'>>
}

export const reflectionQuestions = {
  'cache-coherence-msi': {
    question: '一个核心先读取一条其他核心都没有缓存的数据，随后立即写入。MSI 和 MESI 会分别经历哪些状态？MESI 的 `E` 状态在这次写入时省去了哪一步？',
  },
  'memory-hierarchy-floppy-disk': {
    question: '一张 3.5 英寸软盘的标称容量只有 1.44 MB，同期一块硬盘却可以有 40 MB。为什么当时的人仍然常用软盘分发软件、在电脑间搬运文件或制作备份？试着从单张介质的成本、可更换性和便携性三个方面作答。',
    furtherReading: '延伸阅读：[IBM 的软盘发展史](https://www.ibm.com/history/floppy-disk)。',
  },
} satisfies Record<string, ReflectionQuestion>

export function localizeReflection(original: ReflectionQuestion, locale: Locale) {
  const translated = locale === defaultLocale ? undefined : original.translations?.[locale]
  const parts = [{ text: translated?.question ?? original.question, locale: translated ? locale : defaultLocale }]
  const furtherReading = translated?.furtherReading ?? original.furtherReading
  if (furtherReading) parts.push({ text: furtherReading, locale: translated?.furtherReading === undefined ? defaultLocale : locale })
  return parts
}
