<script setup lang="ts">
import { ChevronDown, Pause, Play, RotateCcw, SkipBack, SkipForward } from '@lucide/vue'
import { useI18n } from '@/composables/useI18n'

const props = defineProps<{
  playing: boolean
  ended: boolean
  index: number
  lastIndex: number
  elapsed: number
  duration: number
  labels: readonly string[]
  positionLabel?: string
}>()
const speed = defineModel<number>('speed', { required: true })
const emit = defineEmits<{ toggle: []; go: [index: number]; seek: [elapsed: number] }>()
const { locale, t } = useI18n()

function seek(event: Event) {
  const slider = event.currentTarget as HTMLInputElement
  emit('seek', slider.valueAsNumber)
}

function seekByKey(event: KeyboardEvent) {
  const offsets: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }
  if (!(event.key in offsets)) return
  event.preventDefault()
  emit('go', props.index + offsets[event.key])
}
</script>

<template>
  <div class="timeline">
    <div class="timeline-controls" :lang="locale">
      <button type="button" class="play-button" :disabled="lastIndex === 0" @click="emit('toggle')">
        <Pause v-if="playing" :size="15" aria-hidden="true" />
        <RotateCcw v-else-if="ended" :size="15" aria-hidden="true" />
        <Play v-else :size="15" fill="currentColor" aria-hidden="true" />
        {{ t(playing ? 'pause' : ended ? 'replay' : 'play') }}
      </button>
      <div class="flex items-center gap-1">
        <button type="button" class="icon-button step-button" :aria-label="t('previousStep')" :title="t('previousStep')" :disabled="index === 0" @click="emit('go', index - 1)">
          <SkipBack :size="16" aria-hidden="true" />
        </button>
        <button type="button" class="icon-button step-button" :aria-label="t('nextStep')" :title="t('nextStep')" :disabled="index === lastIndex" @click="emit('go', index + 1)">
          <SkipForward :size="16" aria-hidden="true" />
        </button>
      </div>
      <span class="timeline-count" aria-hidden="true">{{ t('stepCount', { index, total: lastIndex }) }}</span>
      <label class="speed-select">
        <select v-model.number="speed" :aria-label="t('speed')">
          <option :value="0.5">0.5×</option>
          <option :value="1">1×</option>
          <option :value="1.5">1.5×</option>
          <option :value="2">2×</option>
        </select>
        <ChevronDown :size="13" aria-hidden="true" />
      </label>
    </div>
    <input type="range" class="timeline-range" min="0" :max="duration" step="any" :value="elapsed"
      :disabled="duration === 0" :style="{ '--elapsed': `${duration ? elapsed / duration * 100 : 0}%` }"
      :aria-label="t('experimentProgress')" :aria-valuetext="positionLabel ?? labels[index]" @input="seek" @keydown="seekByKey" />
    <div class="timeline-labels">
      <button v-for="(label, step) in labels" :key="step" type="button" :aria-current="step === index ? 'step' : undefined"
        @click="emit('go', step)">{{ label }}</button>
    </div>
  </div>
</template>
