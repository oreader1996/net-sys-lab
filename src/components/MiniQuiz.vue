<script setup lang="ts">
import { ref, useId } from 'vue'
import type { QuizQuestion } from '@/questions/quizzes'
import { useI18n } from '@/composables/useI18n'
import type { Locale } from '@/i18n/locale'

defineProps<QuizQuestion & { contentLocale: Locale }>()
const { t } = useI18n()
const group = useId()
const selected = ref('')
const submitted = ref('')
</script>

<template>
  <form class="quiz-card" @submit.prevent="submitted = selected">
    <fieldset :lang="contentLocale">
      <legend>{{ question }}</legend>
      <div class="quiz-options">
        <label v-for="option in options" :key="option">
          <input v-model="selected" :name="group" :value="option" type="radio" @change="submitted = ''" />
          <code>{{ option }}</code>
        </label>
      </div>
    </fieldset>
    <button type="submit" class="secondary-button" :disabled="!selected">{{ t('submit') }}</button>
    <p v-if="submitted" role="status" class="quiz-feedback" :data-correct="submitted === answer">
      <strong>{{ t(submitted === answer ? 'correct' : 'retry') }}</strong>
      <span :lang="contentLocale">{{ submitted === answer ? explanation : hint }}</span>
    </p>
  </form>
</template>
