import type { Lesson } from '../types/curriculum'
import { defaultLocale, localizedPath, type Locale } from '../i18n/locale'
import { translate, type MessageKey } from '../i18n/messages'

const sharedSectionTitles: Readonly<Partial<Record<string, MessageKey>>> = {
  overview: 'overview',
  experiment: 'experiment',
  quiz: 'quiz',
  reflection: 'reflection',
}

export const tcpLesson = {
  id: 'tcp-handshake' as const,
  path: '/learn/tcp-handshake/',
  content: 'network/tcp-handshake',
  categoryId: 'network',
  title: 'TCP 三次握手',
  category: '计算机网络',
  chapter: '传输层',
  description: '逐步观察客户端与服务端交换 SYN 和 ACK 报文，理解两个端点如何建立一条可靠的 TCP 连接。',
  tags: { TCP: 'why', SYN: 'why', ACK: 'why' },
  minutes: 8,
  level: '入门',
  quizIds: ['tcp-handshake-final-ack'],
  reflectionIds: [],
  sections: [
    { id: 'overview', title: '课程概览' },
    { id: 'experiment', title: '交互实验' },
    { id: 'why', title: '为什么需要三次握手？' },
    { id: 'fields', title: '如何读懂 Seq 和 Ack？' },
    { id: 'quiz', title: '随堂练习' },
  ],
  translations: {
    en: {
      title: 'TCP Three-Way Handshake',
      category: 'Computer Networks',
      chapter: 'Transport Layer',
      description: 'Follow the SYN and ACK segments exchanged by a client and server to see how two endpoints establish a reliable TCP connection.',
      sections: {
        why: 'Why do we need a three-way handshake?',
        fields: 'How do you read Seq and Ack?',
      },
    },
  },
} satisfies Lesson

export const memoryLesson = {
  id: 'memory-hierarchy' as const,
  path: '/learn/memory-hierarchy/',
  content: 'architecture/memory-hierarchy',
  categoryId: 'architecture',
  title: '存储器层次结构',
  category: '计算机组成原理',
  chapter: '存储系统',
  description: '从寄存器、CPU 缓存和内存一路看到 SSD 与 HDD，理解计算机如何在访问延迟、容量和成本之间取舍。',
  tags: { CPU: 'sram-dram', DRAM: 'sram-dram', SRAM: 'sram-dram', SSD: 'sram-dram', HDD: 'sram-dram', RPM: 'sram-dram' },
  minutes: 8,
  level: '入门',
  quizIds: ['memory-hierarchy-spatial-locality'],
  reflectionIds: [],
  sections: [
    { id: 'overview', title: '课程概览' },
    { id: 'experiment', title: '交互实验' },
    { id: 'hierarchy', title: '从寄存器到硬盘' },
    { id: 'sram-dram', title: '存储芯片与介质' },
    { id: 'tradeoffs', title: '如何权衡延迟、容量和成本？' },
    { id: 'cache-coherence', title: '下一课：缓存一致性' },
    { id: 'quiz', title: '随堂练习' },
  ],
} satisfies Lesson

export const cacheLesson = {
  id: 'cache-coherence' as const,
  path: '/learn/cache-coherence/',
  content: 'architecture/cache-coherence',
  categoryId: 'architecture',
  title: '缓存一致性与 MESI',
  category: '计算机组成原理',
  chapter: '存储系统',
  description: '用四核实验观察同一地址的写入顺序，再理解总线嗅探、写失效和 MESI 的状态转换。',
  tags: { CPU: 'cache-coherence', MESI: 'mesi' },
  minutes: 8,
  level: '入门',
  quizIds: [],
  reflectionIds: ['cache-coherence-msi'],
  sections: [
    { id: 'overview', title: '课程概览' },
    { id: 'experiment', title: '交互实验' },
    { id: 'cache-coherence', title: '多核缓存一致性' },
    { id: 'ordering', title: '写传播与写入顺序' },
    { id: 'snooping', title: '总线嗅探与写失效' },
    { id: 'mesi', title: 'MESI 的四种状态' },
    { id: 'reflection', title: '课后思考' },
  ],
} satisfies Lesson

export const hardDiskLesson = {
  id: 'hard-disk' as const,
  path: '/learn/hard-disk/',
  content: 'architecture/hard-disk',
  categoryId: 'architecture',
  title: '拆解机械硬盘',
  category: '计算机组成原理',
  chapter: '存储系统',
  description: '跟着磁头找一次数据，再用寻道时间和转速算出机械硬盘每秒能完成多少次随机读取。',
  tags: { HDD: 'parts', IOPS: 'iops', RPM: 'latency' },
  minutes: 7,
  level: '入门',
  quizIds: [],
  reflectionIds: [],
  sections: [
    { id: 'overview', title: '课程概览' },
    { id: 'parts', title: '把硬盘拆开看' },
    { id: 'latency', title: '一次随机读取要等多久？', widget: 'hard-disk' },
    { id: 'iops', title: '从毫秒算出 IOPS' },
    { id: 'sequential', title: '为什么顺序读取更快？' },
    { id: 'short-stroking', title: '缩短行程能换来多少 IOPS？' },
  ],
} satisfies Lesson

export const lessons = [tcpLesson, memoryLesson, cacheLesson, hardDiskLesson] as const

export function localizeLesson(lesson: Lesson, locale: Locale) {
  const translated = locale === defaultLocale ? undefined : lesson.translations?.[locale]
  return {
    ...lesson,
    title: translated?.title ?? lesson.title,
    category: translated?.category ?? lesson.category,
    chapter: translated?.chapter ?? lesson.chapter,
    chapterKey: lesson.chapter,
    description: translated?.description ?? lesson.description,
    copyLocale: translated ? locale : defaultLocale,
    path: localizedPath(lesson.path, locale),
    sections: lesson.sections.map(section => {
      const key = sharedSectionTitles[section.id]
      const title = key ? translate(locale, key) : translated?.sections[section.id]
      return { ...section, title: title ?? section.title, locale: title === undefined ? defaultLocale : locale }
    }),
  }
}

type LocalizedLesson = ReturnType<typeof localizeLesson>

export function groupByChapter(items: readonly LocalizedLesson[]) {
  const chapters = new Map<string, LocalizedLesson[]>()
  for (const item of items) {
    const chapter = chapters.get(item.chapterKey)
    if (chapter) chapter.push(item)
    else chapters.set(item.chapterKey, [item])
  }
  return chapters
}

export function getSubjects(items: readonly LocalizedLesson[], locale: Locale) {
  const groups = new Map<string, LocalizedLesson[]>()
  for (const item of items) {
    const group = groups.get(item.categoryId)
    if (group) group.push(item)
    else groups.set(item.categoryId, [item])
  }
  return Array.from(groups, ([id, lessons]) => {
    const label = lessons.find(item => item.copyLocale === locale) ?? lessons[0]!
    return {
      id,
      title: label.category,
      copyLocale: label.copyLocale,
      path: localizedPath(`/subjects/${id}/`, locale),
      lessons,
    }
  })
}
