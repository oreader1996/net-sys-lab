<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowLeftRight, ArrowRight, Check, ChevronDown, Clock3, Cpu, FlaskConical, List, Menu, Moon, Network, Sun, X } from '@lucide/vue'
import { cacheLesson, getSubjects, hardDiskLesson, lessons, localizeLesson, memoryLesson, tcpLesson } from '@/curriculum'
import { abbreviationsPath } from '@/curriculum/abbreviations'
import { useCourseProgress } from '@/curriculum/progress'
import { useI18n } from '@/composables/useI18n'
import { useTheme } from '@/composables/useTheme'
import { getLessonMarkdown } from '@/content/lessonMarkdown'
import { renderLesson } from '@/content/renderLesson'
import { defaultLocale, localizedPath, localeCodes, locales, resolveLocalePath, type Locale } from '@/i18n/locale'
import { localizeQuiz } from '@/questions/quizzes'
import { localizeReflection, reflectionQuestions } from '@/questions/reflections'
import AbbreviationDirectory from '@/components/AbbreviationDirectory.vue'
import CommandPalette from '@/components/CommandPalette.vue'
import CourseNavigation from '@/components/CourseNavigation.vue'
import LessonContents from '@/components/LessonContents.vue'
import LessonFilm from '@/components/LessonFilm.vue'
import { getLessonFilm } from '@/films/lessonFilms'
import MiniQuiz from '@/components/MiniQuiz.vue'
import SiteHome from '@/components/SiteHome.vue'
import SubjectMap from '@/components/SubjectMap.vue'
import CacheCoherenceLab from '@/widgets/architecture/CacheCoherenceLab.vue'
import HardDiskLab from '@/widgets/architecture/HardDiskLab.vue'
import MemoryHierarchyLab from '@/widgets/architecture/MemoryHierarchyLab.vue'
import { memoryLayers } from '@/widgets/architecture/memoryHierarchy'
import TcpHandshakeLab from '@/widgets/network/TcpHandshakeLab.vue'

const { locale, t } = useI18n()
const { pathname } = resolveLocalePath(location.pathname)
const home = pathname === '/'
const abbreviationsActive = pathname === abbreviationsPath
const localizedLessons = lessons.map(item => localizeLesson(item, locale))
const subjects = getSubjects(localizedLessons, locale)
const pagePath = localizedPath(pathname, locale)
const subject = subjects.find(item => item.path === pagePath)
const lessonLinks = new Map(lessons.map(item => [item.path, localizedPath(item.path, locale)]))
lessonLinks.set('/', localizedPath('/', locale))
const courseContent = lessons.map((original, index) => {
  const item = localizedLessons[index]!
  const url = new URL(item.path, location.origin)
  const markdown = getLessonMarkdown(item.content, locale)
  const sections = markdown.locale === locale ? item.sections : original.sections
  const { blocks, sectionText } = renderLesson(markdown.text, sections, url, lessonLinks)
  if (item.id === memoryLesson.id) {
    sectionText.set('hierarchy', Object.values(memoryLayers).map(layer => `${layer.title} ${layer.purpose} ${layer.access}`).join(' '))
  }
  const quizzes = item.quizIds.map(id => ({ id, ...localizeQuiz(id, locale) }))
  const reflectionSection = item.sections.find(section => section.id === 'reflection')
  const reflections = item.reflectionIds.flatMap(id => localizeReflection(reflectionQuestions[id], locale))
    .map(part => ({ ...renderLesson(part.text, [], url, lessonLinks), locale: part.locale }))

  if (reflectionSection && reflections.length) {
    sectionText.set(reflectionSection.id, reflections.map(part => part.text).join(' '))
  }
  if (quizzes.length) sectionText.set('quiz', quizzes.map(({ question }) => question).join(' '))

  return { ...item, blocks, markdownLocale: markdown.locale, sectionText, quizzes, reflectionSection, reflections }
})
const lesson = courseContent.find(item => item.path === pagePath)
const film = lesson && getLessonFilm(lesson.id, locale)
const activeCategory = subject ?? subjects.find(item => item.id === (lesson?.categoryId ?? tcpLesson.categoryId))
const categoryLessons = activeCategory?.lessons ?? []
const { dark, toggleTheme, accent, accentOptions } = useTheme()
const { completedIds, toggle } = useCourseProgress()
const complete = computed(() => lesson !== undefined && completedIds.value.includes(lesson.id))
const drawer = ref<HTMLDialogElement>()
const drawerTrigger = ref<HTMLButtonElement>()
const drawerOpen = ref(false)
const mobile = matchMedia('(max-width: 899px)')
const activeSection = ref(location.hash.slice(1) || 'overview')
const inlineContents = ref<HTMLDetailsElement>()
let sectionElements: HTMLElement[] = []
let sectionFrame = 0

if (lesson) document.title = `${lesson.title} · NetSys Lab`
else if (home) document.title = `${t('home')} · NetSys Lab`
else if (subject) document.title = `${subject.title} · NetSys Lab`
else if (abbreviationsActive) document.title = `${t('abbreviations')} · NetSys Lab`

function switchLanguage(event: Event) {
  const nextLocale = (event.currentTarget as HTMLSelectElement).value as Locale
  const destination = new URL(location.href)
  destination.pathname = localizedPath(pathname, nextLocale)
  location.assign(destination)
}

function updateActiveSection() {
  activeSection.value = location.hash.slice(1) || 'overview'
}

function trackReadingPosition() {
  if (sectionFrame) return
  sectionFrame = requestAnimationFrame(() => {
    sectionFrame = 0
    const guide = (document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0) + 48
    const current = sectionElements.find(section => section.getBoundingClientRect().top <= guide)
    activeSection.value = current?.id ?? 'overview'
  })
}

function closeContents(sectionId?: string) {
  if (!inlineContents.value?.open) return
  inlineContents.value.open = false
  const destination = sectionId ? document.getElementById(sectionId) : inlineContents.value.querySelector('summary')
  if (sectionId) destination?.setAttribute('tabindex', '-1')
  destination?.focus({ preventScroll: true })
}

function openDrawer() {
  drawer.value?.showModal()
  drawerOpen.value = true
}

function restoreDrawerFocus() {
  drawerOpen.value = false
  if (mobile.matches) drawerTrigger.value?.focus()
}

function closeDrawerOnDesktop(event: MediaQueryListEvent) {
  if (!event.matches) drawer.value?.close()
}

onMounted(() => {
  const sectionIds = new Set(lesson?.sections.map(section => section.id))
  sectionElements = Array.from(document.querySelectorAll<HTMLElement>('.lesson-main [id]'))
    .filter(section => sectionIds.has(section.id)).reverse()
  window.addEventListener('hashchange', updateActiveSection)
  window.addEventListener('scroll', trackReadingPosition, { passive: true })
  window.addEventListener('resize', trackReadingPosition)
  mobile.addEventListener('change', closeDrawerOnDesktop)
})
onUnmounted(() => {
  cancelAnimationFrame(sectionFrame)
  window.removeEventListener('hashchange', updateActiveSection)
  window.removeEventListener('scroll', trackReadingPosition)
  window.removeEventListener('resize', trackReadingPosition)
  mobile.removeEventListener('change', closeDrawerOnDesktop)
})
</script>

<template>
  <a class="skip-link" :href="home ? '#home-subjects' : '#main-content'">{{ t(home ? 'skipToSubjects' : subject ? 'skipToSubjectMap' : abbreviationsActive ? 'skipToAbbreviations' : 'skipToContent') }}</a>
  <header class="site-header">
    <div class="header-inner">
      <div class="header-brand">
        <button v-if="!home" ref="drawerTrigger" type="button" class="icon-button menu-toggle" :aria-label="t('openNavigation')"
          :aria-expanded="drawerOpen" aria-controls="course-drawer" aria-haspopup="dialog" @click="openDrawer">
          <Menu :size="21" aria-hidden="true" />
        </button>
        <a class="brand" :href="localizedPath('/', locale)" aria-label="NetSys Lab" :aria-current="home ? 'page' : undefined">
          <span class="brand-icon"><ArrowLeftRight :size="18" :stroke-width="2.5" aria-hidden="true" /></span>
          <span class="brand-name">NetSys Lab</span>
        </a>
      </div>
      <nav class="subject-nav" :aria-label="t('subjectNavigation')">
        <a v-for="item in subjects" :key="item.id" :href="item.path"
          :aria-current="subject?.id === item.id ? 'page' : lesson?.categoryId === item.id ? 'true' : undefined" :lang="item.copyLocale">
          <component :is="item.id === 'network' ? Network : Cpu" :size="18" aria-hidden="true" />
          {{ item.title }}
        </a>
      </nav>
      <div class="header-actions">
        <CommandPalette v-if="home || lesson || subject" :lessons="courseContent" :current-lesson-id="lesson?.id" />
        <div class="language-picker">
          <select :value="locale" :aria-label="t('language')" @change="switchLanguage">
            <option v-for="code in localeCodes" :key="code" :value="code" :lang="code">{{ locales[code].label }}</option>
          </select>
          <ChevronDown :size="13" aria-hidden="true" />
        </div>
        <div class="accent-picker">
          <span class="accent-swatch" aria-hidden="true"></span>
          <select v-model="accent" :aria-label="t('themeColor')">
            <option v-for="option in accentOptions" :key="option" :value="option">{{ t(option) }}</option>
          </select>
          <ChevronDown :size="13" aria-hidden="true" />
        </div>
        <button type="button" class="icon-button theme-toggle" :aria-label="t(dark ? 'lightMode' : 'darkMode')" @click="toggleTheme">
          <Sun v-if="dark" :size="19" aria-hidden="true" /><Moon v-else :size="18" aria-hidden="true" />
        </button>
      </div>
    </div>
  </header>

  <SiteHome v-if="home" :subjects="subjects" />
  <div v-else class="page-layout">
    <aside class="course-sidebar">
      <CourseNavigation :lessons="categoryLessons" :current="lesson" :completed-ids="completedIds"
        :abbreviations-active="abbreviationsActive" />
    </aside>
    <dialog id="course-drawer" ref="drawer" class="course-drawer" :aria-label="t('courseNavigation')" aria-describedby="drawer-subject"
      @close="restoreDrawerFocus" @click.self="drawer?.close()">
      <div class="course-drawer-content">
        <div class="drawer-header">
          <span id="drawer-subject" :lang="activeCategory?.copyLocale">{{ activeCategory?.title }}</span>
          <button class="icon-button" type="button" :aria-label="t('closeNavigation')" autofocus @click="drawer?.close()">
            <X :size="20" aria-hidden="true" />
          </button>
        </div>
        <CourseNavigation :lessons="categoryLessons" :current="lesson" :completed-ids="completedIds"
          :abbreviations-active="abbreviationsActive" @navigate="drawer?.close()" />
      </div>
    </dialog>

    <main v-if="lesson" id="main-content" class="lesson-main">
      <article>
        <header id="overview" class="lesson-hero">
          <p class="lesson-category" :lang="lesson.copyLocale">
            <a :href="activeCategory?.path">{{ lesson.category }}</a><span aria-hidden="true">/</span>{{ lesson.chapter }}
          </p>
          <h1 :lang="lesson.copyLocale">{{ lesson.title }}</h1>
          <p class="lesson-description" :lang="lesson.copyLocale">{{ lesson.description }}</p>
          <div class="lesson-meta">
            <span><Clock3 :size="15" aria-hidden="true" /> {{ t('minutes', { count: lesson.minutes }) }}</span>
            <span class="meta-separator" aria-hidden="true"></span><span>{{ lesson.level === '入门' ? t('beginner') : lesson.level }}</span>
            <details ref="inlineContents" class="inline-contents" @keydown.esc.stop="closeContents()">
              <summary><List :size="16" aria-hidden="true" />{{ t('contents') }}<ChevronDown :size="13" aria-hidden="true" /></summary>
              <LessonContents :sections="lesson.sections" :active-section="activeSection" @navigate="closeContents" />
            </details>
          </div>
        </header>
        <LessonFilm v-if="film" :film="film" />
        <section v-if="lesson.id !== hardDiskLesson.id" id="experiment" class="experiment" aria-labelledby="experiment-heading">
          <h2 id="experiment-heading" class="section-heading"><FlaskConical :size="20" aria-hidden="true" />{{ t('experiment') }}</h2>
          <TcpHandshakeLab v-if="lesson.id === tcpLesson.id" />
          <MemoryHierarchyLab v-else-if="lesson.id === memoryLesson.id" :lang="defaultLocale" />
          <CacheCoherenceLab v-else-if="lesson.id === cacheLesson.id" :lang="defaultLocale" />
        </section>
        <template v-for="(block, index) in lesson.blocks" :key="index">
          <section v-if="block.section" :aria-labelledby="block.section.id" :lang="lesson.markdownLocale">
            <div class="lesson-prose" v-html="block.html"></div>
            <HardDiskLab v-if="block.section.widget === 'hard-disk'" class="experiment" :lang="defaultLocale" />
          </section>
          <div v-else class="lesson-prose" :lang="lesson.markdownLocale" v-html="block.html"></div>
        </template>
        <section v-if="lesson.reflectionSection && lesson.reflections.length" class="lesson-prose" aria-labelledby="reflection">
          <h2 id="reflection">{{ lesson.reflectionSection.title }}</h2>
          <div v-for="(part, index) in lesson.reflections" :key="index" class="reflection-part" :lang="part.locale" v-html="part.html"></div>
        </section>
        <section v-if="lesson.quizzes.length" id="quiz" class="quiz-section">
          <h2>{{ t('quiz') }}</h2>
          <MiniQuiz v-for="{ id, ...quiz } in lesson.quizzes" :key="id" v-bind="quiz" />
        </section>
        <footer class="lesson-footer">
          <button type="button" class="completion-button" :aria-pressed="complete" @click="toggle(lesson.id)">
            <Check :size="17" aria-hidden="true" /> {{ t(complete ? 'completed' : 'markComplete') }}
          </button>
        </footer>
      </article>
    </main>
    <SubjectMap v-else-if="subject" :subject="subject" />
    <AbbreviationDirectory v-else-if="abbreviationsActive" :lessons="localizedLessons" />
    <main v-else id="main-content" class="lesson-main lesson-hero">
      <h1>{{ t('notFound') }}</h1>
      <a class="secondary-button mt-5" :href="localizedPath('/', locale)">{{ t('backToHome') }} <ArrowRight :size="16" aria-hidden="true" /></a>
    </main>

    <aside v-if="lesson" class="contents-sidebar">
      <h2>{{ t('contents') }}</h2>
      <LessonContents :sections="lesson.sections" :active-section="activeSection" />
    </aside>
  </div>
</template>
