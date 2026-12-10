<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowUpRight, Search, X } from '@lucide/vue'
import type { localizeLesson } from '@/curriculum'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{
  lessons: readonly (ReturnType<typeof localizeLesson> & { sectionText: ReadonlyMap<string, string> })[]
  currentLessonId?: string
}>()
const { t } = useI18n()
const dialog = ref<HTMLDialogElement>()
const query = ref('')
const entries = computed(() => props.lessons.flatMap(lesson => {
  const sectionPath = lesson.id === props.currentLessonId ? '' : lesson.path
  return [
    { href: lesson.path, title: lesson.title, titleLocale: lesson.copyLocale, text: lesson.description,
      course: '', courseLocale: lesson.copyLocale, showWhenEmpty: true },
    ...lesson.sections.map(section => ({
      href: `${sectionPath}#${section.id}`,
      title: section.title,
      titleLocale: section.locale,
      text: lesson.sectionText.get(section.id) ?? '',
      course: lesson.title,
      courseLocale: lesson.copyLocale,
      showWhenEmpty: lesson.id === props.currentLessonId,
    })),
  ]
}))
const results = computed(() => {
  const term = query.value.trim().toLowerCase()
  if (!term) return entries.value.filter(entry => entry.showWhenEmpty)

  const titleMatches = []
  const textMatches = []
  for (const entry of entries.value) {
    if (entry.title.toLowerCase().includes(term)) titleMatches.push(entry)
    else if (entry.text.toLowerCase().includes(term)) textMatches.push(entry)
  }
  return [...titleMatches, ...textMatches]
})

function open() {
  if (!dialog.value || dialog.value.open) return
  query.value = ''
  dialog.value.showModal()
}

function openFirstResult(event: KeyboardEvent) {
  const result = results.value[0]
  if (event.isComposing || !result) return
  event.preventDefault()
  dialog.value?.close()
  window.location.assign(result.href)
}

function onShortcut(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    open()
  }
}

onMounted(() => window.addEventListener('keydown', onShortcut))
onUnmounted(() => window.removeEventListener('keydown', onShortcut))
</script>

<template>
  <button type="button" class="search-trigger" aria-haspopup="dialog" :aria-label="t('search')" @click="open">
    <Search :size="16" aria-hidden="true" /><span>{{ t('search') }}</span><kbd>K</kbd>
  </button>
  <dialog ref="dialog" class="search-dialog" :aria-label="t('searchDialog')" @click.self="dialog?.close()">
    <div class="search-content">
      <div class="search-input-row">
        <Search :size="19" aria-hidden="true" />
        <input v-model="query" type="search" autofocus :aria-label="t('searchInput')" :placeholder="t('searchPlaceholder')"
          @keydown.enter="openFirstResult" />
        <button type="button" class="icon-button" :aria-label="t('closeSearch')" @click="dialog?.close()"><X :size="18" /></button>
      </div>
      <ul v-if="results.length" class="search-results">
        <li v-for="result in results" :key="result.href">
          <a :href="result.href" @click="dialog?.close()">
            <span><span :lang="result.titleLocale">{{ result.title }}</span><small v-if="result.course" class="search-result-course" :lang="result.courseLocale">{{ result.course }}</small></span>
            <ArrowUpRight :size="15" aria-hidden="true" />
          </a>
        </li>
      </ul>
      <p v-else class="search-empty">{{ t('noSearchResults') }}</p>
    </div>
  </dialog>
</template>
