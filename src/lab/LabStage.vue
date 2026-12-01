<script setup lang="ts">
import { Orbit, RotateCcw } from '@lucide/vue'
import { computed, useId } from 'vue'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{ title: string; headingId?: string }>()
defineEmits<{ reset: [] }>()
const generatedId = useId()
const headingId = computed(() => props.headingId ?? generatedId)
const { locale, t } = useI18n()
</script>

<template>
  <section class="lab-stage" :aria-labelledby="headingId">
    <header class="lab-header">
      <div class="flex min-w-0 items-center gap-3">
        <span class="lab-icon"><Orbit :size="19" aria-hidden="true" /></span>
        <h3 :id="headingId">{{ title }}</h3>
      </div>
      <button type="button" class="reset-button" :lang="locale" :aria-label="t('resetExperiment')" @click="$emit('reset')">
        <RotateCcw :size="14" aria-hidden="true" /> {{ t('reset') }}
      </button>
    </header>
    <slot name="canvas" />
    <slot name="controls" />
    <slot name="inspection" />
  </section>
</template>
