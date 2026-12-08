<script setup lang="ts">
import { computed, onUnmounted, ref, useId } from 'vue'
import { Film, Pause, Play, RotateCcw } from '@lucide/vue'
import { useI18n } from '@/composables/useI18n'
import type { LessonFilm } from '@/films/lessonFilms'

const props = defineProps<{ film: LessonFilm }>()
const { t } = useI18n()
const headingId = useId()
const audio = ref<HTMLAudioElement>()
const time = ref(0)
const playing = ref(false)
const finished = ref(false)
const failed = ref(false)
let frame = 0

const sceneIndex = computed(() => {
  const next = props.film.scenes.findIndex(scene => scene.start > time.value)
  return next < 0 ? props.film.scenes.length - 1 : Math.max(0, next - 1)
})
const scene = computed(() => props.film.scenes[sceneIndex.value]!)
const sceneProgress = computed(() => {
  const end = props.film.scenes[sceneIndex.value + 1]?.start ?? props.film.duration
  return Math.min(1, (time.value - scene.value.start) / (end - scene.value.start))
})

function syncTime() {
  if (audio.value) time.value = Math.min(audio.value.currentTime, props.film.duration)
}

function tick() {
  syncTime()
  frame = requestAnimationFrame(tick)
}

function onPlay() {
  playing.value = true
  finished.value = false
  cancelAnimationFrame(frame)
  tick()
}

function onPause() {
  playing.value = false
  cancelAnimationFrame(frame)
  syncTime()
}

async function togglePlayback() {
  const track = audio.value
  if (!track) return
  if (!track.paused) {
    track.pause()
    return
  }
  if (failed.value) track.load()
  if (finished.value) seek(0)
  failed.value = false
  try {
    await track.play()
  } catch {
    failed.value = true
  }
}

function seek(seconds: number) {
  time.value = seconds
  finished.value = seconds >= props.film.duration
  if (audio.value) audio.value.currentTime = seconds
}

function seekFromInput(event: Event) {
  seek((event.currentTarget as HTMLInputElement).valueAsNumber)
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
}

onUnmounted(() => cancelAnimationFrame(frame))
</script>

<template>
  <section class="lesson-film" :aria-labelledby="headingId">
    <header class="lab-header">
      <h2 :id="headingId"><Film :size="17" aria-hidden="true" />{{ t('film') }}</h2>
      <span class="film-time">{{ formatTime(time) }} / {{ formatTime(film.duration) }}</span>
    </header>

    <div class="film-stage" :data-direction="scene.direction" :style="{ '--scene-progress': sceneProgress }">
      <h3>{{ scene.title }}</h3>
      <div class="film-diagram">
        <div class="film-node"><strong>{{ scene.nodes[0] }}</strong><code v-if="scene.states">{{ scene.states[0] }}</code></div>
        <div class="film-signal"><code>{{ scene.signal }}</code><span class="film-wire" aria-hidden="true"><i /></span></div>
        <div class="film-node"><strong>{{ scene.nodes[1] }}</strong><code v-if="scene.states">{{ scene.states[1] }}</code></div>
      </div>
    </div>

    <p class="film-caption">{{ scene.caption }}</p>
    <div class="film-controls">
      <button type="button" class="play-button" @click="togglePlayback">
        <Pause v-if="playing" :size="15" aria-hidden="true" />
        <RotateCcw v-else-if="finished" :size="15" aria-hidden="true" />
        <Play v-else :size="15" aria-hidden="true" />
        {{ t(playing ? 'pauseFilm' : finished ? 'replayFilm' : 'playFilm') }}
      </button>
      <input class="timeline-range" type="range" min="0" :max="film.duration" step="any" :value="time"
        :aria-label="t('filmProgress')" :aria-valuetext="`${formatTime(time)} · ${scene.title}`"
        :style="{ '--elapsed': `${time / film.duration * 100}%` }" @input="seekFromInput" />
    </div>
    <p v-if="failed" class="film-caption" role="status">{{ t('filmAudioError') }}</p>
    <details class="film-transcript">
      <summary>{{ t('filmTranscript') }}</summary>
      <ol>
        <li v-for="item in film.scenes" :key="item.start">
          <button type="button" :aria-label="`${formatTime(item.start)} · ${item.title}`" @click="seek(item.start)">{{ formatTime(item.start) }}</button>
          <span>{{ item.caption }}</span>
        </li>
      </ol>
    </details>
    <audio ref="audio" :src="film.src" preload="none" @playing="onPlay" @pause="onPause" @timeupdate="syncTime"
      @ended="finished = true; onPause()" @error="failed = true; onPause()" />
  </section>
</template>
