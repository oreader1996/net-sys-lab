<script setup lang="ts">
import type { NodeState } from '@/types/simulation'
import { useI18n } from '@/composables/useI18n'

defineProps<{ nodes: readonly NodeState[] }>()
const { t } = useI18n()
</script>

<template>
  <div class="state-inspector" :aria-label="t('endpointStates')">
    <dl v-for="node in nodes" :key="node.id" class="state-card">
      <dt><span class="state-dot" :data-tone="node.tone"></span>{{ t('endpointState', { endpoint: node.label }) }}</dt>
      <dd><code :data-testid="`state-${node.id}`" :data-tone="node.tone">{{ node.state }}</code></dd>
    </dl>
  </div>
</template>
