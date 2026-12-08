<script setup lang="ts">
import type { Packet } from '@/types/simulation'
import { useI18n } from '@/composables/useI18n'

defineProps<{
  label: string
  packets: readonly Packet[]
  leftNode: string
  completed: number
  progress: number
}>()
defineEmits<{ select: [step: number] }>()
const { t } = useI18n()

const left = 60
const right = 380
const rowStart = 32
const rowGap = 45
</script>

<template>
  <div class="flow-diagram">
    <svg class="flow-track" :viewBox="`0 0 440 ${packets.length * rowGap + 4}`" role="img" :aria-label="label">
      <path :d="`M${left} 0 V${packets.length * rowGap} M${right} 0 V${packets.length * rowGap}`" class="flow-lifeline" />
      <g v-for="(packet, index) in packets" :key="index"
        :transform="`translate(0 ${rowStart + index * rowGap})`"
        :class="['flow-row', { 'is-complete': index < completed, 'is-current': index === (progress > 0 ? completed : completed - 1) }]">
        <g :transform="packet.from === leftNode ? undefined : 'translate(440 0) scale(-1 1)'">
          <path :d="`M${left + 6} 0 H${right - 8}`" class="flow-path" pathLength="1" />
          <path v-if="index === completed && progress > 0" :d="`M${left + 6} 0 H${right - 8}`"
            class="flow-trail" pathLength="1" stroke-dasharray="1" :stroke-dashoffset="1 - progress" />
          <path :d="`M${right - 15} -4 L${right - 8} 0 L${right - 15} 4`" class="flow-arrow" />
        </g>
        <rect x="164" y="-11" width="112" height="22" rx="6" class="flow-label-bg" />
        <text x="220" y="0" class="flow-label" dominant-baseline="central" text-anchor="middle">{{ packet.label }}</text>
        <circle v-if="index === completed && progress > 0"
          :cx="packet.from === leftNode ? left + progress * (right - left) : right - progress * (right - left)"
          cy="0" r="4.5" class="flow-pulse" />
      </g>
    </svg>
    <button v-for="(packet, index) in packets" :key="index" class="flow-hit-target" type="button"
      :style="{ top: `${(rowStart + index * rowGap) / (packets.length * rowGap + 4) * 100}%` }"
      :aria-label="t('viewPacketArrival', { packet: packet.label })" :title="t('viewPacketArrival', { packet: packet.label })"
      :aria-current="completed === index + 1 && progress === 0 ? 'step' : undefined"
      @click="$emit('select', index + 1)" />
  </div>
</template>
