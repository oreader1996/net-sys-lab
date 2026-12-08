<script setup lang="ts">
import { useI18n } from '@/composables/useI18n'

defineProps<{
  sections: readonly { id: string; title: string; locale: string }[]
  activeSection: string
}>()
defineEmits<{ navigate: [id: string] }>()
const { t } = useI18n()
</script>

<template>
  <nav :aria-label="t('contents')">
    <ul>
      <li v-for="section in sections" :key="section.id">
        <a :href="`#${section.id}`" :lang="section.locale" :aria-current="activeSection === section.id ? 'location' : undefined"
          @click="$emit('navigate', section.id)">{{ section.title }}</a>
      </li>
    </ul>
  </nav>
</template>
