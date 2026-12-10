<script setup lang="ts">
import { computed, onScopeDispose, ref } from 'vue'
import LabStage from '@/lab/LabStage.vue'
import TimelineBar from '@/lab/TimelineBar.vue'
import { useTimeline } from '@/lab/useTimeline'
import type { Step } from '@/types/simulation'
import HardDiskScene from './HardDiskScene.vue'

const sectorHalfAngle = 8
const steps = [
  { title: '寻道', description: '悬臂绕支点摆动，把磁头移向目标磁道。盘片在寻道期间继续旋转。', nodes: [], armAngle: -23, diskAngle: -172 },
  { title: '等待旋转', description: '磁头已对准目标磁道，但目标扇区还在别处。悬臂保持位置，等待扇区转到磁头下方。', nodes: [], armAngle: 0, diskAngle: -90 },
  { title: '开始读取', description: '目标扇区的前沿转到磁头下方。盘片继续旋转，磁头感测经过下方的磁性变化。', nodes: [], armAngle: 0, diskAngle: -sectorHalfAngle },
  { title: '读取完成', description: '扇区的后沿经过磁头，读取得到的数据由控制器交给主机。硬盘仍在旋转，演示停在这里。', nodes: [], armAngle: 0, diskAngle: sectorHalfAngle },
] as const satisfies readonly (Step & { armAngle: number; diskAngle: number })[]

const labels = steps.map(step => step.title)
const { currentIndex, currentStep, subProgress, elapsedMs, totalMs, lastIndex, playing, ended, speed, goTo, seek,
  togglePlayback, pauseOutsideViewport } = useTimeline(steps, { stepDurationMs: 1400 })

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const reducedMotion = ref(motionPreference.matches)
function updateMotionPreference(event: MediaQueryListEvent) {
  reducedMotion.value = event.matches
}
motionPreference.addEventListener('change', updateMotionPreference)
onScopeDispose(() => motionPreference.removeEventListener('change', updateMotionPreference))

const view = ref<'3d' | 'top'>('3d')
const diskScene = ref<InstanceType<typeof HardDiskScene> | null>(null)
const sceneReady = ref(false)
const sceneUnavailable = ref(false)
const showScene = computed(() => view.value === '3d' && sceneReady.value)

function useTopView() {
  view.value = 'top'
  sceneReady.value = false
}

function onSceneUnavailable() {
  sceneUnavailable.value = true
  useTopView()
}

function resetExperiment() {
  goTo(0)
  diskScene.value?.resetView()
}

function angle(part: 'armAngle' | 'diskAngle') {
  const start = steps[currentIndex.value]![part]
  const end = steps[currentIndex.value + 1]?.[part] ?? start
  return reducedMotion.value ? start : start + (end - start) * subProgress.value
}

const armAngle = computed(() => angle('armAngle'))
const diskAngle = computed(() => angle('diskAngle'))
</script>

<template>
  <LabStage title="一次随机读取" @reset="resetExperiment" @visibility="pauseOutsideViewport">
    <template #canvas>
      <div class="diagram" :class="{ 'hard-disk-diagram-3d': view === '3d' }">
        <figure class="diagram-inner">
          <div class="hard-disk-views" role="group" aria-label="硬盘视图">
            <button type="button" :aria-pressed="view === '3d'" :disabled="sceneUnavailable" @click="view = '3d'">3D</button>
            <button type="button" :aria-pressed="view === 'top'" @click="useTopView">俯视</button>
          </div>
          <p v-if="sceneUnavailable" class="hard-disk-view-status" role="status">3D 视图无法加载，已切换到俯视图。</p>
          <div class="hard-disk-viewport">
            <HardDiskScene v-if="view === '3d'" ref="diskScene" :class="{ 'is-loading': !showScene }" :aria-hidden="!showScene"
              :arm-angle="armAngle" :disk-angle="diskAngle" :sector-half-angle="sectorHalfAngle"
              @ready="sceneReady = true" @unavailable="onSceneUnavailable" />
            <svg v-if="!showScene" class="hard-disk-schematic" viewBox="0 0 320 220" role="img" aria-label="机械硬盘寻道俯视图">
              <circle class="hard-disk-platter" cx="144" cy="112" r="94" />
              <circle v-for="radius in [32, 50, 86]" :key="radius" class="hard-disk-track" cx="144" cy="112" :r="radius" />
              <circle class="hard-disk-target-track" cx="144" cy="112" r="68" />
              <circle class="hard-disk-spindle" cx="144" cy="112" r="11" />
              <g class="hard-disk-rotor" :style="{ '--rotation': `${diskAngle}deg` }">
                <circle class="hard-disk-sector-marks" cx="144" cy="112" r="90" pathLength="24" />
                <path class="hard-disk-sector" data-part="目标扇区" d="M 211.34 102.54 A 68 68 0 0 1 211.34 121.46" />
                <path class="hard-disk-spindle-mark" d="M 144 112 L 144 102" />
              </g>
              <path class="hard-disk-direction" d="M 55 94 A 91 91 0 0 1 98.5 33.2 M 89 32 L 98.5 33.2 L 95 42" />
              <g class="hard-disk-arm" :style="{ '--rotation': `${armAngle}deg` }">
                <path class="hard-disk-arm-body" d="M 268 190 L 212 112" />
                <circle class="hard-disk-head" data-part="磁头" cx="212" cy="112" r="5.5" />
              </g>
              <circle class="hard-disk-pivot" cx="268" cy="190" r="9" />
              <text x="27" y="25">盘片旋转</text>
              <text x="276" y="168">悬臂</text>
              <text x="262" y="214">支点</text>
            </svg>
          </div>
          <figcaption class="hard-disk-legend">
            <span class="hard-disk-track-label">目标磁道</span>
            <span class="hard-disk-sector-label">目标扇区</span>
            <span class="hard-disk-head-label">磁头</span>
          </figcaption>
        </figure>
      </div>
    </template>
    <template #controls>
      <TimelineBar v-model:speed="speed" :playing="playing" :ended="ended" :index="currentIndex" :last-index="lastIndex"
        :elapsed="elapsedMs" :duration="totalMs" :labels="labels" @toggle="togglePlayback" @go="goTo" @seek="seek" />
    </template>
    <template #inspection>
      <div class="lab-inspection" role="status">
        <div class="step-description">
          <h4>{{ currentStep.title }}</h4>
          <p>{{ currentStep.description }}</p>
          <p>图示只展示一个记录面，时间轴按演示阶段等分。</p>
        </div>
      </div>
    </template>
  </LabStage>
</template>
