<script setup lang="ts">
import { ArrowRight, Box } from '@lucide/vue'
import type { Packet } from '@/types/simulation'
import { useI18n } from '@/composables/useI18n'

defineProps<{ packet?: Packet; fromLabel?: string; toLabel?: string }>()
const { t } = useI18n()
</script>

<template>
  <div class="packet-detail" data-testid="packet-detail">
    <Box :size="15" aria-hidden="true" />
    <template v-if="packet">
      <strong class="packet-label">{{ packet.label }}</strong>
      <span class="packet-direction">{{ fromLabel }} <ArrowRight :size="12" :aria-label="t('packetDestination')" /> {{ toLabel }}</span>
      <code v-for="field in packet.fields" :key="field.label">{{ field.label }} {{ field.value }}</code>
    </template>
    <span v-else>{{ t('waitingForPacket') }}</span>
  </div>
</template>
