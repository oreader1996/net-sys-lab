import type { NodeState, Packet, Step } from '@/types/simulation'
import type { getHandshakeCopy } from './tcpHandshakeCopy'

interface HandshakeStep extends Step {
  transit?: {
    description: string
    nodes?: readonly NodeState[]
  }
}

type Endpoint = 'client' | 'server'
const tones: Record<string, NodeState['tone']> = {
  CLOSED: 'neutral',
  LISTEN: 'neutral',
  'SYN-SENT': 'waiting',
  'SYN-RECEIVED': 'waiting',
  ESTABLISHED: 'ready',
}

function packet(label: string, from: Endpoint, seq: number, ack?: number): Packet {
  return {
    label,
    from,
    to: from === 'client' ? 'server' : 'client',
    fields: [
      { label: 'Seq', value: seq },
      ...(ack === undefined ? [] : [{ label: 'Ack', value: ack }]),
    ],
  }
}

export function createHandshakeSteps(copy: ReturnType<typeof getHandshakeCopy>): readonly [HandshakeStep, ...HandshakeStep[]] {
  function node(id: Endpoint, state: string): NodeState {
    return { id, label: copy[id], state, tone: tones[state] }
  }

  return [
    {
      title: copy.initialTitle,
      description: copy.initialDescription,
      nodes: [node('client', 'CLOSED'), node('server', 'LISTEN')],
    },
    {
      title: copy.synTitle,
      description: copy.synDescription,
      nodes: [node('client', 'SYN-SENT'), node('server', 'SYN-RECEIVED')],
      packet: packet('SYN', 'client', 1000),
      transit: {
        description: copy.synTransit,
        nodes: [node('client', 'SYN-SENT'), node('server', 'LISTEN')],
      },
    },
    {
      title: copy.synAckTitle,
      description: copy.synAckDescription,
      nodes: [node('client', 'ESTABLISHED'), node('server', 'SYN-RECEIVED')],
      packet: packet('SYN + ACK', 'server', 5000, 1001),
      transit: { description: copy.synAckTransit },
    },
    {
      title: copy.ackTitle,
      description: copy.ackDescription,
      nodes: [node('client', 'ESTABLISHED'), node('server', 'ESTABLISHED')],
      packet: packet('ACK', 'client', 1001, 5001),
      transit: { description: copy.ackTransit },
    },
  ]
}
