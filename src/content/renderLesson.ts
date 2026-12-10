import MarkdownIt from 'markdown-it'
import type { LessonSection } from '@/types/curriculum'
import { resolveLocalePath } from '@/i18n/locale'

export function renderLesson(markdown: string, sections: readonly LessonSection[], pageUrl: URL, lessonLinks: ReadonlyMap<string, string>) {
  const renderer = new MarkdownIt({ html: false })
  renderer.renderer.rules.link_open = (tokens, index, options, _env, self) => {
    const token = tokens[index]
    const href = token.attrGet('href')
    if (href && URL.canParse(href, pageUrl)) {
      const url = new URL(href, pageUrl)
      if ((url.protocol === 'https:' || url.protocol === 'http:') && url.origin !== pageUrl.origin) {
        token.attrSet('target', '_blank')
        token.attrSet('rel', 'noopener')
      } else if (url.origin === pageUrl.origin && !/^[#?]/.test(href)) {
        const localized = lessonLinks.get(resolveLocalePath(url.pathname).pathname)
        if (localized) token.attrSet('href', `${localized}${url.search}${url.hash}`)
      }
    }
    return self.renderToken(tokens, index, options)
  }
  const env = {}
  const tokens = renderer.parse(markdown, env)
  const sectionText = new Map<string, string>()
  const bodyText: string[] = []
  const blocks: { html: string; section?: LessonSection }[] = []
  let blockStart = 0
  let blockSection: LessonSection | undefined
  let sectionId: string | undefined

  function finishBlock(end: number) {
    if (end === blockStart) return
    const html = renderer.renderer.render(tokens.slice(blockStart, end), renderer.options, env)
    blocks.push({ html, section: blockSection })
    blockStart = end
  }

  for (const [index, token] of tokens.entries()) {
    if (token.type === 'heading_open') {
      const section = sections.find(item => item.title === tokens[index + 1]?.content)
      if (token.level === 0 && token.tag === 'h2' && (blockSection || section?.widget)) {
        finishBlock(index)
        blockSection = section?.widget ? section : undefined
      }
      if (section) {
        sectionId = section.id
        token.attrSet('id', sectionId)
      }
    }
    if (token.type === 'inline') {
      const text = token.children?.map(child => {
        if (child.type === 'softbreak' || child.type === 'hardbreak') return ' '
        return child.content
      }).join('') ?? ''
      bodyText.push(text)
      if (sectionId) sectionText.set(sectionId, `${sectionText.get(sectionId) ?? ''} ${text}`)
    }
  }

  finishBlock(tokens.length)
  return { blocks, html: blocks.map(block => block.html).join(''), sectionText, text: bodyText.join(' ') }
}
