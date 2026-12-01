import { ref } from 'vue'
import { readStored, writeStored } from '@/utils/storage'
import { lessons } from '.'

const storageKey = 'netsys-lab:completed-lessons'

function loadCompletedLessons(): string[] {
  try {
    const saved: unknown = JSON.parse(readStored(storageKey) ?? '[]')
    return Array.isArray(saved) ? lessons.filter(lesson => saved.includes(lesson.id)).map(lesson => lesson.id) : []
  } catch {
    return []
  }
}

export function useCourseProgress() {
  const completedIds = ref(loadCompletedLessons())

  function toggle(id: string) {
    completedIds.value = completedIds.value.includes(id)
      ? completedIds.value.filter(completed => completed !== id)
      : [...completedIds.value, id]
    writeStored(storageKey, JSON.stringify(completedIds.value))
  }

  return { completedIds, toggle }
}
