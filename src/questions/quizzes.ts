import { defaultLocale, type Locale, type Localized } from '../i18n/locale'

export interface QuizQuestion {
  question: string
  options: readonly string[]
  answer: string
  hint: string
  explanation: string
}

export const quizQuestions = {
  'tcp-handshake-final-ack': {
    question: '服务端的 SYN 使用序列号 5000，客户端最后发出的 Ack 应该是多少？',
    options: ['1001', '5000', '5001'],
    answer: '5001',
    hint: '想想 SYN 消耗了几个序列号。',
    explanation: 'SYN 占用一个序列号，客户端期望的下一个序列号是 5001。',
  },
  'memory-hierarchy-spatial-locality': {
    question: '程序刚读过数组中一个元素，紧接着读取相邻元素。这个访问模式主要体现了什么？',
    options: ['时间局部性', '空间局部性', '持久性'],
    answer: '空间局部性',
    hint: '留意两次访问的地址之间有什么关系。',
    explanation: '相邻元素的地址接近，可能已随同一条缓存行进入缓存。',
  },
} satisfies Record<string, QuizQuestion>

const translations: Localized<Partial<Record<keyof typeof quizQuestions, QuizQuestion>>> = {
  en: {
    'tcp-handshake-final-ack': {
      ...quizQuestions['tcp-handshake-final-ack'],
      question: 'The server sends a SYN with sequence number 5000. What Ack should the client send in its final segment?',
      hint: 'How many sequence numbers does a SYN consume?',
      explanation: 'The SYN consumes one sequence number, so the client expects 5001 next.',
    },
  },
}

export function localizeQuiz(id: keyof typeof quizQuestions, locale: Locale) {
  const translated = locale === defaultLocale ? undefined : translations[locale]?.[id]
  return { ...(translated ?? quizQuestions[id]), contentLocale: translated ? locale : defaultLocale }
}
