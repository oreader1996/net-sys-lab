<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, BookOpen, Check } from '@lucide/vue'
import { useI18n } from '@/composables/useI18n'
import type { localizeLesson } from '@/curriculum'
import { abbreviationsPath } from '@/curriculum/abbreviations'
import { localizedPath } from '@/i18n/locale'

type Lesson = ReturnType<typeof localizeLesson>

const props = defineProps<{ lessons: readonly Lesson[]; current?: Lesson; completedIds: readonly string[]; abbreviationsActive?: boolean }>()
defineEmits<{ navigate: [] }>()
const { locale, t } = useI18n()

const chapters = computed(() => {
  const groups = new Map<string, Lesson[]>()
  for (const lesson of props.lessons) {
    const items = groups.get(lesson.chapter) ?? []
    items.push(lesson)
    groups.set(lesson.chapter, items)
  }
  return groups
})
const completedCount = computed(() => props.lessons.filter(lesson => props.completedIds.includes(lesson.id)).length)
</script>

<template>
  <div class="course-nav-body">
    <nav :aria-label="t('courseNavigation')">
      <h2 class="sidebar-heading"><BookOpen :size="16" aria-hidden="true" />{{ t('courseList') }}</h2>
      <div v-for="[chapter, items] in chapters" :key="chapter">
        <h3 class="sidebar-chapter" :lang="items[0]?.copyLocale">{{ chapter }}</h3>
        <a v-for="item in items" :key="item.id" :href="item.path" class="lesson-link"
          :aria-current="current?.id === item.id ? 'page' : undefined" @click="$emit('navigate')">
          <span class="lesson-indicator"><Check v-if="completedIds.includes(item.id)" :size="13" aria-hidden="true" /></span>
          <span :lang="item.copyLocale">{{ item.title }}</span>
        </a>
      </div>
      <a :href="localizedPath(abbreviationsPath, locale)" class="lesson-link abbreviation-nav-link"
        :aria-current="abbreviationsActive ? 'page' : undefined" @click="$emit('navigate')">
        <ArrowRight :size="16" aria-hidden="true" />{{ t('abbreviations') }}
      </a>
    </nav>
    <div class="course-progress">
      <div><span>{{ t('courseProgress') }}</span><strong>{{ t('courseCount', { done: completedCount, total: lessons.length }) }}</strong></div>
      <progress :max="lessons.length" :value="completedCount" :aria-label="t('courseProgressLabel')"></progress>
    </div>
  </div>
</template>
