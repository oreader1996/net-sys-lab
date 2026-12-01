<script setup lang="ts">
import { computed } from 'vue'
import { BookOpen, Check, Cpu, Network } from '@lucide/vue'
import { useI18n } from '@/composables/useI18n'
import type { localizeLesson } from '@/curriculum'

type Lesson = ReturnType<typeof localizeLesson>

const props = defineProps<{ lessons: readonly Lesson[]; current?: Lesson; completedIds: readonly string[] }>()
defineEmits<{ navigate: [] }>()
const { t } = useI18n()

const categories = computed(() => {
  const groups = new Map<string, { name: string; locale: Lesson['copyLocale']; chapters: Map<string, Lesson[]> }>()
  for (const lesson of props.lessons) {
    const group = groups.get(lesson.categoryId) ?? { name: lesson.category, locale: lesson.copyLocale, chapters: new Map() }
    const items = group.chapters.get(lesson.chapter) ?? []
    items.push(lesson)
    group.chapters.set(lesson.chapter, items)
    groups.set(lesson.categoryId, group)
  }
  return groups
})
</script>

<template>
  <div class="course-nav-body">
    <nav :aria-label="t('courseNavigation')">
      <h2 class="sidebar-heading"><BookOpen :size="16" aria-hidden="true" />{{ t('courseList') }}</h2>
      <div v-for="[categoryId, category] in categories" :key="categoryId" class="sidebar-category">
        <div class="sidebar-group">
          <component :is="categoryId === 'network' ? Network : Cpu" :size="17" aria-hidden="true" />
          <span :lang="category.locale">{{ category.name }}</span>
        </div>
        <div v-for="[chapter, items] in category.chapters" :key="chapter">
          <div class="sidebar-chapter" :lang="items[0]?.copyLocale">{{ chapter }}</div>
          <a v-for="item in items" :key="item.id" :href="item.path" class="lesson-link"
            :aria-current="current?.id === item.id ? 'page' : undefined" @click="$emit('navigate')">
            <span class="lesson-indicator"><Check v-if="completedIds.includes(item.id)" :size="13" aria-hidden="true" /></span>
            <span :lang="item.copyLocale">{{ item.title }}</span>
          </a>
        </div>
      </div>
    </nav>
    <div class="course-progress">
      <div><span>{{ t('courseProgress') }}</span><strong>{{ t('courseCount', { done: completedIds.length, total: lessons.length }) }}</strong></div>
      <progress :max="lessons.length" :value="completedIds.length" :aria-label="t('courseProgressLabel')"></progress>
    </div>
  </div>
</template>
