import { describe, expect, it } from "bun:test"
import { parseCpuStat, computeCpuPercent, readOsCpus } from "./collectors/cpu"
import { parseMemInfo, readOsMemory } from "./collectors/memory"
import { computeRate, parseNetDev } from "./collectors/network"
import { computeDisk, createDiskReader } from "./collectors/disk"
import { createMetricsCollector } from "./metrics"

describe("parseCpuStat", () => {
  it("parses cpu line", () => {
    expect(parseCpuStat("cpu  100 0 50 850 0 0 0\n")).toEqual({
      total: 1000,
      idle: 850,
    })
  })

  it("returns null when no cpu line exists", () => {
    expect(parseCpuStat("intr 0\nctxt 0\n")).toBeNull()
  })
})

describe("parseMemInfo", () => {
  it("computes totals without MemAvailable", () => {
    const text = [
      "MemTotal: 1000 kB",
      "MemFree: 100 kB",
      "Buffers: 50 kB",
      "Cached: 200 kB",
    ].join("\n")
    expect(parseMemInfo(text)).toEqual({
      total: 1024000,
      used: 665600,
      swapTotal: 0,
      swapUsed: 0,
    })
  })

  it("uses MemAvailable when present", () => {
    const text = [
      "MemTotal: 1000 kB",
      "MemFree: 100 kB",
      "Buffers: 50 kB",
      "Cached: 200 kB",
      "MemAvailable: 400 kB",
    ].join("\n")
    expect(parseMemInfo(text)).toEqual({
      total: 1024000,
      used: 614400,
      swapTotal: 0,
      swapUsed: 0,
    })
  })

  it("parses swap used from SwapTotal and SwapFree", () => {
    const text = [
      "MemTotal: 1000 kB",
      "MemAvailable: 400 kB",
      "SwapTotal: 500 kB",
      "SwapFree: 200 kB",
    ].join("\n")
    expect(parseMemInfo(text)).toEqual({
      total: 1024000,
      used: 614400,
      swapTotal: 512000,
      swapUsed: 307200,
    })
  })

  it("clamps swap used at zero when SwapFree exceeds SwapTotal", () => {
    const text = [
      "MemTotal: 1000 kB",
      "MemAvailable: 400 kB",
      "SwapTotal: 100 kB",
      "SwapFree: 200 kB",
    ].join("\n")
    expect(parseMemInfo(text)?.swapUsed).toBe(0)
  })

  it("reports zero swap when SwapTotal is zero", () => {
    const text = [
      "MemTotal: 1000 kB",
      "MemAvailable: 400 kB",
      "SwapTotal: 0 kB",
      "SwapFree: 0 kB",
    ].join("\n")
    expect(parseMemInfo(text)?.swapTotal).toBe(0)
    expect(parseMemInfo(text)?.swapUsed).toBe(0)
  })
})

describe("parseNetDev", () => {
  it("sums eth0 and ignores lo and veth", () => {
    const text = [
      "Inter-|   Receive                                                |  Transmit",
      " face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed",
      "    lo: 1000 1 0 0 0 0 0 0 2000 1 0 0 0 0 0 0",
      "  eth0: 300 3 0 0 0 0 0 0 400 4 0 0 0 0 0 0",
      "veth1: 500 5 0 0 0 0 0 0 600 6 0 0 0 0 0 0",
    ].join("\n")
    expect(parseNetDev(text)).toEqual({ rx: 300, tx: 400 })
  })
})

describe("computeRate", () => {
  it("returns bytes per second", () => {
    expect(computeRate(200, 100, 2)).toBe(50)
  })

  it("returns null for counter reset", () => {
    expect(computeRate(50, 100, 2)).toBeNull()
  })

  it("returns null for zero elapsed time", () => {
    expect(computeRate(100, 100, 0)).toBeNull()
  })
})

describe("computeDisk", () => {
  it("computes disk usage", () => {
    const result = computeDisk({ blocks: 1000, bfree: 200, bavail: 150, bsize: 4096 })
    expect(result).not.toBeNull()
    expect(result?.used).toBe(3276800)
    expect(result?.total).toBe(3891200)
    expect(result?.percent).toBeCloseTo(84.21, 2)
  })
})

describe("createDiskReader", () => {
  it("caches successful reads within the ttl and refreshes after it", () => {
    let now = 0
    let calls = 0
    const reader = createDiskReader("/unused", {
      ttlMs: 30_000,
      now: () => now,
      read: () => {
        calls++
        return { total: 1000, used: calls * 100, percent: calls * 10 }
      },
    })

    expect(reader.read()?.used).toBe(100)
    now = 29_999
    expect(reader.read()?.used).toBe(100)
    expect(calls).toBe(1)

    now = 30_000
    expect(reader.read()?.used).toBe(200)
    expect(calls).toBe(2)
  })

  it("does not cache failed reads", () => {
    let now = 0
    let calls = 0
    const reader = createDiskReader("/unused", {
      ttlMs: 30_000,
      now: () => now,
      read: () => {
        calls++
        return calls === 1 ? null : { total: 1000, used: 500, percent: 50 }
      },
    })

    expect(reader.read()).toBeNull()
    expect(reader.read()?.used).toBe(500)
    expect(calls).toBe(2)
    // Success is cached from here on.
    expect(reader.read()?.used).toBe(500)
    expect(calls).toBe(2)
  })
})

describe("createMetricsCollector", () => {
  it("returns snapshot with numeric at and diskPath", () => {
    const path = process.cwd()
    const snapshot = createMetricsCollector(path).sample()
    expect(typeof snapshot.at).toBe("number")
    expect(snapshot.diskPath).toBe(path)
  })
})

describe("computeCpuPercent", () => {
  it("returns 20 for normal delta", () => {
    expect(computeCpuPercent({ total: 1000, idle: 800 }, { total: 500, idle: 400 })).toBe(20)
  })

  it("returns null for counter reset", () => {
    expect(computeCpuPercent({ total: 400, idle: 300 }, { total: 500, idle: 400 })).toBeNull()
  })
})

describe("readOsCpus", () => {
  it("returns object with finite total and idle", () => {
    const sample = readOsCpus()
    expect(Number.isFinite(sample.total)).toBe(true)
    expect(Number.isFinite(sample.idle)).toBe(true)
  })
})

describe("readOsMemory", () => {
  it("returns object with total > 0 and used >= 0", () => {
    const sample = readOsMemory()
    expect(sample.total).toBeGreaterThan(0)
    expect(sample.used).toBeGreaterThanOrEqual(0)
    expect(sample.swapTotal).toBe(0)
    expect(sample.swapUsed).toBe(0)
  })
})

describe("createMetricsCollector swap", () => {
  it("reports numeric swap fields with a consistent percent", () => {
    const snapshot = createMetricsCollector(process.cwd()).sample()
    expect(snapshot.swapTotal).toBeGreaterThanOrEqual(0)
    expect(snapshot.swapUsed).toBeGreaterThanOrEqual(0)
    expect(snapshot.swapUsed).toBeLessThanOrEqual(snapshot.swapTotal)
    if (snapshot.swapTotal > 0) {
      expect(snapshot.swapPercent).not.toBeNull()
      expect(snapshot.swapPercent!).toBeGreaterThanOrEqual(0)
      expect(snapshot.swapPercent!).toBeLessThanOrEqual(100)
    } else {
      expect(snapshot.swapPercent).toBeNull()
      expect(snapshot.swapUsed).toBe(0)
    }
  })
})

describe("createMetricsCollector networkReason", () => {
  it("has networkReason with allowed value", () => {
    const snapshot = createMetricsCollector(process.cwd()).sample()
    expect("networkReason" in snapshot).toBe(true)
    expect([null, "linux only", "unavailable"]).toContain(snapshot.networkReason)
  })
})
