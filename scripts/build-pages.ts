import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'
import { getSubjects, lessons, localizeLesson } from '../src/curriculum/index'
import { abbreviationsPath } from '../src/curriculum/abbreviations'
import { localizedPath, localeCodes } from '../src/i18n/locale'
import { translate } from '../src/i18n/messages'

export function buildPages(): Plugin {
  let outputDirectory: string

  return {
    name: 'build-lesson-pages',
    apply: 'build',
    configResolved(config) {
      outputDirectory = resolve(config.root, config.build.outDir)
    },
    async writeBundle() {
      const template = await readFile(join(outputDirectory, 'index.html'), 'utf8')
      const pages = localeCodes.flatMap(locale => {
        const localized = lessons.map(lesson => ({ locale, ...localizeLesson(lesson, locale) }))
        const subjects = getSubjects(localized, locale).map(({ path, title }) => ({
          locale,
          path,
          title,
          description: translate(locale, 'subjectMapDescription', { title }),
        }))
        return [...localized, ...subjects, {
          locale,
          path: localizedPath('/', locale),
          title: translate(locale, 'home'),
          description: translate(locale, 'homeDescription'),
        }, {
          locale,
          path: localizedPath(abbreviationsPath, locale),
          title: translate(locale, 'abbreviations'),
          description: translate(locale, 'abbreviationsDescription'),
        }]
      })
      await Promise.all(pages.map(async (page) => {
        const directory = join(outputDirectory, page.path)
        await mkdir(directory, { recursive: true })
        const html = template
          .replace(/<html lang="[^"]*">/, () => `<html lang="${page.locale}">`)
          .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(page.title)} · NetSys Lab</title>`)
          .replace(/(<meta name="description" content=")[^"]*/, (_, prefix: string) => `${prefix}${escapeHtml(page.description)}`)
          .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix: string) => `${prefix}${escapeHtml(page.title)} · NetSys Lab`)
          .replace(/(<meta property="og:description" content=")[^"]*/, (_, prefix: string) => `${prefix}${escapeHtml(page.description)}`)
          .replace(/(<meta property="og:type" content=")[^"]*/, (_, prefix: string) => `${prefix}${'content' in page ? 'article' : 'website'}`)
        await writeFile(join(directory, 'index.html'), html)
      }))
    },
  }
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
