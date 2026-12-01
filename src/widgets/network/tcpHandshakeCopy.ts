import { defaultLocale, type Locale, type Localized } from '@/i18n/locale'

const chinese = {
  title: '连接建立过程',
  client: '客户端',
  server: '服务端',
  diagram: 'TCP 报文时序图。SYN 与 ACK 由客户端发往服务端，SYN + ACK 由服务端发往客户端。',
  ready: '准备',
  inFlight: '{packet} 报文在途',
  initialTitle: '准备建立连接',
  initialDescription: '服务端正在监听，客户端尚未发送报文。点击播放或下一步，发出第一个 SYN。',
  synTitle: '客户端发送 SYN',
  synDescription: '客户端选择初始序列号 1000 并发送 SYN。服务端收到后，进入 SYN-RECEIVED。',
  synTransit: '客户端已进入 SYN-SENT，服务端仍在监听，等待 SYN 到达。',
  synAckTitle: '服务端回复 SYN + ACK',
  synAckDescription: '服务端发送初始序列号 5000，同时以 1001 确认客户端的 SYN。客户端收到后进入 ESTABLISHED。',
  synAckTransit: 'SYN + ACK 正在发往客户端，两端仍在等待确认。',
  ackTitle: '客户端发送 ACK',
  ackDescription: '客户端以 5001 确认服务端的 SYN。服务端收到这个 ACK 后，双方均处于 ESTABLISHED。',
  ackTransit: '最后一个 ACK 正在发往服务端，客户端已建立连接。',
}

const translations: Localized<Partial<typeof chinese>> = {
  en: {
    title: 'Connection establishment',
    client: 'Client',
    server: 'Server',
    diagram: 'TCP message sequence diagram. The client sends SYN and ACK to the server. The server sends SYN + ACK to the client.',
    ready: 'Ready',
    inFlight: '{packet} in flight',
    initialTitle: 'Ready to connect',
    initialDescription: 'The server is listening. Press Play or Next step to send the first SYN from the client.',
    synTitle: 'Client sends SYN',
    synDescription: 'The client chooses initial sequence number 1000 and sends a SYN. The server enters SYN-RECEIVED when the segment arrives.',
    synTransit: 'The client has entered SYN-SENT. The server is still listening and waiting for the SYN.',
    synAckTitle: 'Server replies with SYN + ACK',
    synAckDescription: 'The server sends initial sequence number 5000 and acknowledges the client’s SYN with Ack 1001. The client enters ESTABLISHED when the segment arrives.',
    synAckTransit: 'The SYN + ACK is on its way to the client. Both sides are still waiting for an acknowledgment.',
    ackTitle: 'Client sends ACK',
    ackDescription: 'The client acknowledges the server’s SYN with Ack 5001. When the server receives this ACK, both endpoints are in ESTABLISHED.',
    ackTransit: 'The final ACK is on its way to the server. The connection is established on the client side.',
  },
}

export function getHandshakeCopy(locale: Locale) {
  return { ...chinese, ...(locale === defaultLocale ? undefined : translations[locale]) }
}
