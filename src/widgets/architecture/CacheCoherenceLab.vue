<script setup lang="ts">
import { computed } from 'vue'
import LabStage from '@/lab/LabStage.vue'
import TimelineBar from '@/lab/TimelineBar.vue'
import { useTimeline } from '@/lab/useTimeline'
import type { Step } from '@/types/simulation'

const cores = [1, 2, 3, 4] as const

function coreX(core: number) {
  return core * 120 - 60
}

function transfer(price: 5000 | 6000, writer: 1 | 2, reader?: 3 | 4) {
  const x = coreX(writer)
  const lane = reader === 3 ? 180 : 205
  const route = reader === undefined ? `M${x} 46V105` : `M${x} 156V${lane}H${coreX(reader)}V46`
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  path.setAttribute('d', route)
  return { price, writer, reader, route, path, length: path.getTotalLength() }
}

type Transfer = ReturnType<typeof transfer>
type CacheStep = Step & { transfers: readonly Transfer[] }

const steps: readonly [CacheStep, ...CacheStep[]] = [
  {
    title: '初始',
    description: '播放或单步查看两个核心如何观察同一个 iPhone 价格的两次写入。',
    nodes: [], transfers: [],
  },
  {
    title: '并发写入',
    description: '核心 1 和核心 2 分别将 iPhone 价格写为 6000 元和 5000 元。',
    nodes: [], transfers: [transfer(6000, 1), transfer(5000, 2)],
  },
  {
    title: '首次读取',
    description: '核心 3 先读到 5000 元，核心 4 先读到 6000 元。',
    nodes: [], transfers: [transfer(5000, 2, 3), transfer(6000, 1, 4)],
  },
  {
    title: '再次读取',
    description: '核心 3 接着读到 6000 元，核心 4 接着读到 5000 元。两个核心看到的写入顺序相反。',
    nodes: [], transfers: [transfer(6000, 1, 3), transfer(5000, 2, 4)],
  },
]

const labels = steps.map(step => step.title)
const { elapsedMs, totalMs, lastIndex, playing, speed, currentIndex, currentStep, subProgress, ended, seek, goTo, togglePlayback, pauseOutsideViewport } =
  useTimeline(steps, { stepDurationMs: 1650 })

const completed = computed(() => steps.slice(1, currentIndex.value + 1).flatMap(step => step.transfers))
const paths = computed(() => (subProgress.value > 0 ? steps[currentIndex.value + 1] : steps[currentIndex.value])?.transfers ?? [])
const movingPrices = computed(() => subProgress.value === 0 ? [] : paths.value.map(item => {
  const { x, y } = item.path.getPointAtLength(item.length * subProgress.value)
  return { price: item.price, x, y }
}))
const caches = computed(() => cores.map(core => ({
  core,
  x: coreX(core),
  price: completed.value.filter(item => (item.reader ?? item.writer) === core).at(-1)?.price,
})))
const observations = computed(() => [3, 4].map(core => ({
  core,
  prices: completed.value.filter(item => item.reader === core).map(item => item.price),
})))
</script>

<template>
  <LabStage class="cache-stage" title="多核缓存一致性" heading-id="cache-coherence" @reset="goTo(0)" @visibility="pauseOutsideViewport">
    <template #canvas>
      <div class="diagram cache-diagram">
        <svg class="diagram-inner flow-track" viewBox="0 0 480 252" role="img" aria-label="四个 CPU 核心、各自的缓存与共享主存">
          <path v-for="{ core, x } in caches" :key="core" class="flow-lifeline" :d="`M${x} 46V229`" />
          <path v-for="item in paths" :key="item.price" class="cache-route" :data-price="item.price" :d="item.route" />
          <g v-for="{ core, x, price } in caches" :key="core" class="cache-nodes" :data-price="price">
            <rect class="cache-core" :x="x - 53" y="6" width="106" height="40" rx="8" />
            <text :x="x" y="26">核心 {{ core }}</text>
            <rect class="cache-slot" :x="x - 53" y="105" width="106" height="51" rx="8" />
            <text :x="x" :y="price ? 120 : 131">缓存 {{ core }}</text>
            <text v-if="price" class="cache-value" :x="x" y="142">{{ price }} 元</text>
          </g>
          <g class="cache-nodes">
            <rect class="cache-slot" x="7" y="220" width="466" height="29" rx="7" />
            <text x="240" y="235">共享主存</text>
          </g>
          <g v-for="{ price, x, y } in movingPrices" :key="price" class="cache-token" :data-price="price" :transform="`translate(${x} ${y})`">
            <rect x="-28" y="-12" width="56" height="24" rx="6" />
            <text x="0" y="0">{{ price }}</text>
          </g>
        </svg>
      </div>
    </template>
    <template #controls>
      <TimelineBar v-model:speed="speed" :playing="playing" :ended="ended" :index="currentIndex" :last-index="lastIndex"
        :elapsed="elapsedMs" :duration="totalMs" :labels="labels" @toggle="togglePlayback" @go="goTo" @seek="seek" />
    </template>
    <template #inspection>
      <div class="lab-inspection">
        <div class="step-description">
          <div role="status">
            <h4>{{ currentStep.title }}</h4>
            <p>{{ currentStep.description }}</p>
          </div>
          <p>这是缺少缓存一致性保证的简化模型。缓存一致性要求各核心对同一地址的写入有共同顺序。</p>
        </div>
        <div class="state-inspector">
          <div v-for="{ core, prices } in observations" :key="core" class="state-card cache-history">
            <h4 :id="`cache-history-${core}`">核心 {{ core }} 读取顺序</h4>
            <ol :aria-labelledby="`cache-history-${core}`">
              <li v-for="price in prices" :key="price"><span :data-price="price">{{ price }} 元</span></li>
            </ol>
            <p v-if="prices.length === 0">等待读取</p>
          </div>
        </div>
      </div>
    </template>
  </LabStage>
</template>
