<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from '@/composables/useI18n'
import type { localizeLesson } from '@/curriculum'
import { abbreviationNames, type Abbreviation } from '@/curriculum/abbreviations'

const props = defineProps<{ lessons: readonly ReturnType<typeof localizeLesson>[] }>()
const { t } = useI18n()
const query = ref('')
const entries = computed(() => {
  const search = query.value.trim().toLowerCase()
  return (Object.keys(abbreviationNames) as Abbreviation[]).flatMap(code => {
    const name = abbreviationNames[code]
    if (!code.toLowerCase().includes(search) && !name.toLowerCase().includes(search)) return []

    const links = props.lessons.flatMap(lesson => {
      const section = lesson.tags?.[code]
      return section ? [{ id: lesson.id, title: lesson.title, locale: lesson.copyLocale, href: `${lesson.path}#${section}` }] : []
    })
    const [first, ...others] = links
    return first ? [{ code, name, first, others }] : []
  })
})
</script>

<template>
  <main id="main-content" class="lesson-main">
    <div class="abbreviation-directory">
      <header class="lesson-hero">
        <h1>{{ t('abbreviations') }}</h1>
        <p class="lesson-description">{{ t('abbreviationsDescription') }}</p>
      </header>
      <div class="abbreviation-search">
        <label for="abbreviation-search">{{ t('abbreviationSearch') }}</label>
        <input id="abbreviation-search" v-model="query" type="search" />
      </div>
      <ul v-if="entries.length" class="abbreviation-list">
        <li v-for="entry in entries" :key="entry.code">
          <details v-if="entry.others.length">
            <summary class="abbreviation-entry">
              <strong lang="en">{{ entry.code }}</strong>{{ ' ' }}<span lang="en">{{ entry.name }}</span>
            </summary>
            <ul class="abbreviation-lessons">
              <li v-for="link in [entry.first, ...entry.others]" :key="link.id">
                <a :href="link.href" :lang="link.locale">{{ link.title }}</a>
              </li>
            </ul>
          </details>
          <a v-else class="abbreviation-entry" :href="entry.first.href">
            <strong lang="en">{{ entry.code }}</strong>{{ ' ' }}<span lang="en">{{ entry.name }}</span>
          </a>
        </li>
      </ul>
      <p class="abbreviation-status" role="status">{{ entries.length ? '' : t('noAbbreviationResults') }}</p>
    </div>
  </main>
</template>
