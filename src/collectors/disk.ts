import { statfsSync } from "node:fs"
import type { DiskSample } from "../types"

export function computeDisk(info: {
  blocks: number
  bfree: number
  bavail: number
  bsize: number
}): DiskSample | null {
  const { blocks, bfree, bavail, bsize } = info
  if (
    !Number.isFinite(blocks) ||
    !Number.isFinite(bfree) ||
    !Number.isFinite(bavail) ||
    !Number.isFinite(bsize)
  ) {
    return null
  }

  const used = (blocks - bfree) * bsize
  const total = (blocks - bfree + bavail) * bsize
  if (total <= 0) return null

  const percent = Math.min(100, Math.max(0, (used / total) * 100))
  return { total, used, percent }
}

export type DiskReaderOptions = {
  ttlMs?: number
  now?: () => number
  read?: () => DiskSample | null
}

export function createDiskReader(path: string, options: DiskReaderOptions = {}): { read(): DiskSample | null } {
  const ttlMs = options.ttlMs ?? 30_000
  const now = options.now ?? Date.now
  const read = options.read ?? (() => readDisk(path))

  let cached: DiskSample | null = null
  let cachedAt = 0

  return {
    read(): DiskSample | null {
      const t = now()
      if (cached && t - cachedAt < ttlMs) return cached

      const sample = read()
      if (sample === null) return null

      cached = sample
      cachedAt = t
      return cached
    },
  }
}

export function readDisk(path: string): DiskSample | null {
  try {
    const info = statfsSync(path)
    return computeDisk({
      blocks: Number(info.blocks),
      bfree: Number(info.bfree),
      bavail: Number(info.bavail),
      bsize: Number(info.bsize),
    })
  } catch {
    return null
  }
}
