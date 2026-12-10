<script setup lang="ts">
import { onMounted, onScopeDispose, ref, watch } from 'vue'
import type { createHardDiskScene } from './hardDiskScene'

const props = defineProps<{ armAngle: number; diskAngle: number; sectorHalfAngle: number }>()
const emit = defineEmits<{ ready: []; unavailable: [] }>()
const canvas = ref<HTMLCanvasElement | null>(null)
let scene: ReturnType<typeof createHardDiskScene>
let resizeObserver: ResizeObserver | undefined
let themeObserver: MutationObserver | undefined
let disposed = false

function draw() {
  scene?.draw(props.armAngle, props.diskAngle)
}

function resetView() {
  scene?.resetView()
}

defineExpose({ resetView })

function onContextLost() {
  if (!disposed) emit('unavailable')
}

watch(() => [props.armAngle, props.diskAngle], draw, { flush: 'post' })

onMounted(async () => {
  const element = canvas.value!
  try {
    const { createHardDiskScene } = await import('./hardDiskScene')
    if (disposed) return
    scene = createHardDiskScene(element, props.sectorHalfAngle)
    if (!scene) {
      emit('unavailable')
      return
    }
    element.addEventListener('webglcontextlost', onContextLost)
    scene.updateColors()
    let ready = false
    resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      if (!scene || !width || !height) return
      scene.resize(width, height)
      draw()
      if (!ready) {
        ready = true
        emit('ready')
      }
    })
    resizeObserver.observe(element)
    themeObserver = new MutationObserver(() => {
      scene?.updateColors()
      draw()
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-accent'] })
  } catch {
    if (!disposed) emit('unavailable')
  }
})

onScopeDispose(() => {
  disposed = true
  resizeObserver?.disconnect()
  themeObserver?.disconnect()
  canvas.value?.removeEventListener('webglcontextlost', onContextLost)
  scene?.dispose()
})
</script>

<template>
  <canvas ref="canvas" class="hard-disk-canvas" role="img" aria-label="机械硬盘寻道 3D 视图"
    aria-description="方向键旋转，Shift 加方向键平移，加号和减号缩放。"
    tabindex="0" @pointerdown.middle.prevent @keydown="scene?.handleViewKey($event)" />
</template>
