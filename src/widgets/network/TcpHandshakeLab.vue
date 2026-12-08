<script setup lang="ts">
import { LaptopMinimal, Server } from '@lucide/vue'
import { computed } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { defaultLocale } from '@/i18n/locale'
import { formatMessage } from '@/i18n/messages'
import FlowTrack from '@/lab/FlowTrack.vue'
import LabStage from '@/lab/LabStage.vue'
import PacketBadge from '@/lab/PacketBadge.vue'
import StateInspector from '@/lab/StateInspector.vue'
import TimelineBar from '@/lab/TimelineBar.vue'
import { useTimeline } from '@/lab/useTimeline'
import { createHandshakeSteps } from './tcpHandshake'
import { getHandshakeCopy } from './tcpHandshakeCopy'

const { locale } = useI18n()
const copy = getHandshakeCopy(locale)
const handshakeSteps = createHandshakeSteps(copy)
const {
  elapsedMs, totalMs, lastIndex, playing, speed, currentIndex, currentStep, subProgress, ended, seek, goTo, togglePlayback, pauseOutsideViewport,
} = useTimeline(handshakeSteps, { stepDurationMs: 1200 })
const packets = handshakeSteps.flatMap(step => step.packet ? [step.packet] : [])
const labels = handshakeSteps.map(step => step.packet?.label ?? copy.ready)
const inFlight = computed(() => subProgress.value > 0 ? handshakeSteps[currentIndex.value + 1] : undefined)
const displayed = computed(() => {
  const transit = inFlight.value?.transit
  return {
    title: inFlight.value?.packet ? formatMessage(copy.inFlight, { packet: inFlight.value.packet.label }) : currentStep.value.title,
    description: transit?.description ?? currentStep.value.description,
    nodes: transit?.nodes ?? currentStep.value.nodes,
    packet: inFlight.value?.packet ?? currentStep.value.packet,
  }
})

function endpointLabel(id?: string) {
  return displayed.value.nodes.find(node => node.id === id)?.label
}
</script>

<template>
  <LabStage :title="copy.title" @reset="goTo(0)" @visibility="pauseOutsideViewport">
    <template #canvas>
      <div class="diagram">
        <div class="diagram-inner">
          <div class="diagram-endpoints">
            <div class="endpoint">
              <span class="endpoint-icon"><LaptopMinimal :size="19" aria-hidden="true" /></span>
              <strong>{{ copy.client }}</strong><small v-if="locale === defaultLocale" lang="en">Client</small>
            </div>
            <div class="endpoint">
              <span class="endpoint-icon"><Server :size="18" aria-hidden="true" /></span>
              <strong>{{ copy.server }}</strong><small v-if="locale === defaultLocale" lang="en">Server</small>
            </div>
          </div>
          <FlowTrack :label="copy.diagram"
            :packets="packets" left-node="client" :completed="currentIndex" :progress="subProgress" @select="goTo" />
        </div>
      </div>
    </template>
    <template #controls>
      <TimelineBar v-model:speed="speed" :playing="playing" :ended="ended" :index="currentIndex"
        :last-index="lastIndex" :elapsed="elapsedMs" :duration="totalMs" :labels="labels"
        :position-label="inFlight ? displayed.title : undefined"
        @toggle="togglePlayback" @go="goTo" @seek="seek" />
    </template>
    <template #inspection>
      <div class="lab-inspection">
        <div class="step-description">
          <h4>{{ displayed.title }}</h4>
          <p>{{ displayed.description }}</p>
        </div>
        <PacketBadge :packet="displayed.packet" :from-label="endpointLabel(displayed.packet?.from)"
          :to-label="endpointLabel(displayed.packet?.to)" />
        <StateInspector :nodes="displayed.nodes" />
      </div>
    </template>
  </LabStage>
</template>
