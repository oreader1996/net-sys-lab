<script setup lang="ts">
import { ArrowRight, Cpu, Network } from '@lucide/vue'
import { useI18n } from '@/composables/useI18n'
import { groupByChapter, type getSubjects } from '@/curriculum'
import { abbreviationsPath } from '@/curriculum/abbreviations'
import { localizedPath } from '@/i18n/locale'

defineProps<{ subjects: ReturnType<typeof getSubjects> }>()
const { locale, t } = useI18n()
</script>

<template>
  <main id="main-content" class="site-home">
    <header class="home-hero">
      <h1>NetSys Lab</h1>
      <p>{{ t('homeDescription') }}</p>
    </header>
    <section aria-labelledby="home-subjects">
      <h2 id="home-subjects" tabindex="-1">{{ t('chooseSubject') }}</h2>
      <ul class="home-subjects" role="list">
        <li v-for="subject in subjects" :key="subject.id">
          <a class="home-subject" :href="subject.path" :aria-labelledby="`home-subject-${subject.id}`">
            <span class="home-subject-icon">
              <component :is="subject.id === 'network' ? Network : Cpu" :size="24" aria-hidden="true" />
            </span>
            <h3 :id="`home-subject-${subject.id}`" :lang="subject.copyLocale">{{ subject.title }}</h3>
            <ul class="home-chapters" role="list">
              <li v-for="[key, items] in groupByChapter(subject.lessons)" :key="key" :lang="items[0]?.copyLocale">
                {{ items[0]?.chapter }}
              </li>
            </ul>
            <span class="home-map-link">{{ t('subjectMap') }}<ArrowRight :size="16" aria-hidden="true" /></span>
          </a>
        </li>
      </ul>
    </section>
    <a class="home-reference" :href="localizedPath(abbreviationsPath, locale)">{{ t('abbreviations') }}<ArrowRight :size="16" aria-hidden="true" /></a>
  </main>
</template>
