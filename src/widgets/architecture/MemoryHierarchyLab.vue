<script setup lang="ts">
import { computed, ref } from 'vue'
import { Cpu, Pause, Play } from '@lucide/vue'
import LabStage from '@/lab/LabStage.vue'
import { memoryLayers, type MemoryLayer } from './memoryHierarchy'

const processorLayers = [
  { id: 'registers', period: '0.9s' },
  { id: 'l1', period: '1.2s' },
  { id: 'l2', period: '1.5s' },
  { id: 'l3', period: '1.9s' },
  { id: 'dram', period: '2.5s' },
] as const
const storageDevices = [{ id: 'ssd', period: '3.3s' }, { id: 'hdd', period: '4.5s' }] as const
const selected = ref<keyof typeof memoryLayers>('cpu')
const layer = computed<MemoryLayer>(() => memoryLayers[selected.value])
const paused = ref(false)
const visible = ref(false)
</script>

<template>
  <LabStage id="hierarchy-lab" heading-id="hierarchy" title="从寄存器到硬盘" @reset="selected = 'cpu'" @visibility="visible = $event">
    <template #canvas>
      <div class="diagram hierarchy-diagram" role="group" aria-label="存储器层级图">
        <div class="diagram-inner hierarchy-pyramid" :data-paused="paused || !visible">
          <div class="hierarchy-processor" role="group" aria-label="CPU 与主存">
            <button type="button" class="hierarchy-cpu" :aria-pressed="selected === 'cpu'" @click="selected = 'cpu'">
              <Cpu :size="17" aria-hidden="true" />处理器（CPU）
            </button>
            <template v-for="{ id, period } in processorLayers" :key="id">
              <div class="hierarchy-exchange" :style="{ '--exchange-period': period }" aria-hidden="true">
                <span class="hierarchy-pipe hierarchy-request"><span class="hierarchy-pulse"></span></span>
                <span class="hierarchy-pipe hierarchy-response"><span class="hierarchy-pulse"></span></span>
              </div>
              <button type="button" class="hierarchy-tier" :aria-pressed="selected === id" @click="selected = id">{{ memoryLayers[id].title }}</button>
            </template>
          </div>
          <div class="hierarchy-storage" role="group" aria-label="持久化存储">
            <div v-for="{ id, period } in storageDevices" :key="id">
              <div class="hierarchy-exchange" :style="{ '--exchange-period': period }" aria-hidden="true">
                <span class="hierarchy-pipe hierarchy-request"><span class="hierarchy-pulse"></span></span>
                <span class="hierarchy-pipe hierarchy-response"><span class="hierarchy-pulse"></span></span>
              </div>
              <button type="button" class="hierarchy-tier" :aria-pressed="selected === id" @click="selected = id">{{ memoryLayers[id].title }}</button>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template #controls>
      <div class="timeline">
        <div class="timeline-controls hierarchy-toolbar">
          <button class="play-button hierarchy-motion-toggle" type="button" :aria-label="paused ? '继续动画' : '暂停动画'" @click="paused = !paused">
            <Play v-if="paused" :size="14" aria-hidden="true" />
            <Pause v-else :size="14" aria-hidden="true" />{{ paused ? '播放' : '暂停' }}
          </button>
          <p class="hierarchy-legend">
            <span class="hierarchy-request">读取请求向下</span><span class="hierarchy-response">数据返回向上</span>
          </p>
        </div>
      </div>
    </template>
    <template #inspection>
      <div class="lab-inspection hierarchy-inspection" role="status">
        <div class="step-description">
          <h4>{{ layer.title }}</h4>
          <p>{{ layer.purpose }}</p>
          <p>{{ layer.access }}</p>
          <p v-if="layer.latency">缓存延迟按命中估算，硬盘延迟按小块随机读取估算。</p>
        </div>
        <dl v-if="layer.latency" class="state-inspector hierarchy-metrics">
          <div class="state-card"><dt>示例延迟</dt><dd><code>{{ layer.latency }}</code></dd></div>
          <div class="state-card"><dt>示例容量</dt><dd><code>{{ layer.capacity }}</code></dd></div>
        </dl>
      </div>
    </template>
  </LabStage>
</template>
