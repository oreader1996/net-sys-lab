import { computed, onScopeDispose, ref } from 'vue'
import type { Step, TimelineConfig } from '@/types/simulation'

export function useTimeline(steps: readonly [Step, ...Step[]], { stepDurationMs }: TimelineConfig) {
  const lastIndex = steps.length - 1
  const totalMs = lastIndex * stepDurationMs
  const elapsedMs = ref(0)
  const playing = ref(false)
  const speed = ref(1)
  const currentIndex = computed(() => Math.floor(elapsedMs.value / stepDurationMs))
  const currentStep = computed(() => steps[currentIndex.value]!)
  const subProgress = computed(() => (elapsedMs.value % stepDurationMs) / stepDurationMs)
  const ended = computed(() => elapsedMs.value === totalMs)
  let frame = 0
  let previousTime = 0

  function pause() {
    cancelAnimationFrame(frame)
    playing.value = false
  }

  function tick(now: number) {
    elapsedMs.value = Math.min(totalMs, elapsedMs.value + (now - previousTime) * speed.value)
    previousTime = now
    if (ended.value) pause()
    else frame = requestAnimationFrame(tick)
  }

  function togglePlayback() {
    if (playing.value) {
      pause()
      return
    }
    if (lastIndex === 0) return
    if (ended.value) elapsedMs.value = 0
    previousTime = performance.now()
    playing.value = true
    frame = requestAnimationFrame(tick)
  }

  function seek(timeMs: number) {
    pause()
    elapsedMs.value = Math.max(0, Math.min(totalMs, timeMs))
  }

  function goTo(index: number) {
    seek(index * stepDurationMs)
  }

  onScopeDispose(pause)

  function pauseOutsideViewport(visible: boolean) {
    if (!visible) pause()
  }

  return { elapsedMs, totalMs, lastIndex, playing, speed, currentIndex, currentStep, subProgress, ended, seek, goTo, togglePlayback, pauseOutsideViewport }
}
