<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight } from '@lucide/vue'
import { groupByChapter, type getSubjects } from '@/curriculum'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{ subject: ReturnType<typeof getSubjects>[number] }>()
const { t } = useI18n()
const chapters = computed(() => groupByChapter(props.subject.lessons))
</script>

<template>
  <main id="main-content" class="subject-map-main" tabindex="-1">
    <nav class="subject-map" :aria-label="t('subjectMap')">
      <h1 class="subject-map-root" :lang="subject.copyLocale">{{ subject.title }}</h1>
      <ul class="subject-map-branches" role="list">
        <li v-for="[key, items] in chapters" :key="key" class="subject-map-branch">
          <h2 class="subject-map-node subject-map-chapter" :lang="items[0]?.copyLocale">{{ items[0]?.chapter }}</h2>
          <ul class="subject-map-branches" role="list">
            <li v-for="item in items" :key="item.id" class="subject-map-branch">
              <a class="subject-map-node subject-map-lesson" :href="item.path" :lang="item.copyLocale">
                {{ item.title }}<ArrowRight :size="15" aria-hidden="true" />
              </a>
              <ul v-if="item.sections.length" class="subject-map-branches" role="list">
                <li v-for="section in item.sections" :key="section.id" class="subject-map-branch">
                  <a class="subject-map-node subject-map-section" :href="`${item.path}#${section.id}`" :lang="section.locale">
                    {{ section.title }}
                  </a>
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
    </nav>
  </main>
</template>
