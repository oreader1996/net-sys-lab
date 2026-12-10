import type { quizQuestions } from '../questions/quizzes'
import type { reflectionQuestions } from '../questions/reflections'
import type { Localized } from '../i18n/locale'
import type { Abbreviation } from '../curriculum/abbreviations'

export interface LessonSection {
  id: string
  title: string
  widget?: 'hard-disk'
}

export interface Lesson {
  id: string
  path: string
  content: string
  categoryId: string
  title: string
  category: string
  chapter: string
  description: string
  minutes: number
  level: string
  sections: readonly LessonSection[]
  tags?: Readonly<Partial<Record<Abbreviation, string>>>
  quizIds: readonly (keyof typeof quizQuestions)[]
  reflectionIds: readonly (keyof typeof reflectionQuestions)[]
  translations?: Localized<Pick<Lesson, 'title' | 'description' | 'chapter' | 'category'> & {
    sections: Readonly<Partial<Record<string, string>>>
  }>
}
