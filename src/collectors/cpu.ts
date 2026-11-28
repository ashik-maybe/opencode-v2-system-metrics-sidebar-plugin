import { readFileSync } from "node:fs"
import type { CpuSample } from "../types"

export function parseCpuStat(text: string): CpuSample | null {
  const line = text.split("\n").find((l) => l.startsWith("cpu "))
  if (!line) return null

  const fields = line.trim().split(/\s+/).slice(1).map(Number)
  if (fields.length < 5) return null
  if (fields.some((v) => !Number.isFinite(v))) return null

  const total = fields.reduce((sum, v) => sum + v, 0)
  const idle = fields[3] + fields[4]
  return { total, idle }
}

export function createCpuReader(): { read(): number | null } {
  let prev: CpuSample | null = null

  return {
    read(): number | null {
      try {
        const text = readFileSync("/proc/stat", "utf8")
        const sample = parseCpuStat(text)
        if (!sample) return null

        if (!prev) {
          prev = sample
          return null
        }

        const totalDelta = sample.total - prev.total
        const idleDelta = sample.idle - prev.idle
        prev = sample

        if (totalDelta <= 0) return null
        const percent = ((totalDelta - idleDelta) / totalDelta) * 100
        return Math.min(100, Math.max(0, percent))
      } catch {
        return null
      }
    },
  }
}
