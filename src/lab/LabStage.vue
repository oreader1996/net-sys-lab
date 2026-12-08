<script setup lang="ts">
import { Orbit, RotateCcw } from '@lucide/vue'
import { computed, onMounted, onUnmounted, ref, useId } from 'vue'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{ title: string; headingId?: string }>()
const emit = defineEmits<{ reset: []; visibility: [visible: boolean] }>()
const generatedId = useId()
const headingId = computed(() => props.headingId ?? generatedId)
const { locale, t } = useI18n()
const stage = ref<HTMLElement>()
let observer: IntersectionObserver | undefined
let inViewport = false

function updateVisibility() {
  emit('visibility', inViewport && !document.hidden)
}

onMounted(() => {
  if (!stage.value) return
  observer = new IntersectionObserver(([entry]) => {
    inViewport = Boolean(entry?.isIntersecting)
    updateVisibility()
  })
  observer.observe(stage.value)
  document.addEventListener('visibilitychange', updateVisibility)
})

onUnmounted(() => {
  observer?.disconnect()
  document.removeEventListener('visibilitychange', updateVisibility)
})
</script>

<template>
  <section ref="stage" class="lab-stage" :aria-labelledby="headingId">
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
    <div class="lab-controls"><slot name="controls" /></div>
    <slot name="inspection" />
  </section>
</template>
