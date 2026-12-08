import type { Locale } from '@/i18n/locale'
import scripts from './scripts.json'
import timings from './timing.json'

export interface FilmScene {
  title: string
  caption: string
  nodes: readonly string[]
  signal: string
  direction?: string
  states?: readonly string[]
  start: number
}

export interface LessonFilm {
  src: string
  duration: number
  scenes: readonly FilmScene[]
}

type ScriptScene = Omit<FilmScene, 'title' | 'caption' | 'start'> & Record<Locale, Pick<FilmScene, 'title' | 'caption'>>

export function getLessonFilm(id: string, locale: Locale): LessonFilm | undefined {
  const key = id as keyof typeof scripts
  const script: readonly ScriptScene[] | undefined = Object.hasOwn(scripts, key) ? scripts[key] : undefined
  if (!script) return
  const { starts, duration } = timings[key][locale]

  return {
    src: `/films/${id}-${locale}.mp3`,
    duration,
    scenes: script.map(({ nodes, signal, direction, states, [locale]: copy }, index) => ({
      title: copy.title, caption: copy.caption, nodes, signal, direction, states, start: starts[index]!,
    })),
  }
}
