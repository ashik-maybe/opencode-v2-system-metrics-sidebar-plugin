export type CpuSample = {
  total: number
  idle: number
}

export type MemorySample = {
  total: number
  used: number
}

export type DiskSample = {
  total: number
  used: number
  percent: number
}

export type NetworkSample = {
  rx: number
  tx: number
  rxRate: number | null
  txRate: number | null
}

export type Snapshot = {
  at: number
  cpuPercent: number | null
  memUsed: number
  memTotal: number
  memPercent: number | null
  rx: number
  tx: number
  rxRate: number | null
  txRate: number | null
  diskUsed: number
  diskTotal: number
  diskPercent: number | null
  diskPath: string
}

export type MetricColor = any

export type MetricTheme = {
  text: {
    base: MetricColor
    muted: MetricColor
    faint: MetricColor
    feedback: {
      warning: { base: MetricColor }
      error: { base: MetricColor }
    }
  }
  hue: {
    accent: Record<number, MetricColor>
  }
}

export type MetricState = {
  collapsed: () => boolean
  toggle: () => void
}
