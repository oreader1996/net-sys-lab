export const abbreviationsPath = '/abbreviations/'

export const abbreviationNames = {
  ACK: 'Acknowledgment',
  CPU: 'Central Processing Unit',
  DRAM: 'Dynamic Random-Access Memory',
  HDD: 'Hard Disk Drive',
  IOPS: 'Input/Output Operations per Second',
  MESI: 'Modified, Exclusive, Shared, Invalid',
  RPM: 'Revolutions per Minute',
  SRAM: 'Static Random-Access Memory',
  SSD: 'Solid-State Drive',
  SYN: 'Synchronize',
  TCP: 'Transmission Control Protocol',
} as const

export type Abbreviation = keyof typeof abbreviationNames
