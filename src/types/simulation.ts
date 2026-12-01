export interface Packet {
  label: string
  from: string
  to: string
  fields: readonly { label: string; value: string | number }[]
}

export interface NodeState {
  id: string
  label: string
  state: string
  tone: 'neutral' | 'waiting' | 'ready'
}

export interface Step {
  title: string
  description: string
  nodes: readonly NodeState[]
  packet?: Packet
}

export interface TimelineConfig {
  stepDurationMs: number
}
