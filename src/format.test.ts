import { describe, expect, it } from "bun:test"

import { displaySignature, formatBytes, formatPercent, formatPercentPadded, formatRate, formatShortPercent, formatTemp, makeBar, shortReason, tempCue, thresholdCue } from "./format"
import { metricColor } from "./theme"
import type { MetricTheme, Snapshot } from "./types"

const theme: MetricTheme = {
  text: {
    base: "base",
    muted: "muted",
    faint: "faint",
    feedback: {
      warning: { base: "warning" },
      error: { base: "error" },
    },
  },
  hue: {
    accent: { 200: "accent" },
  },
}

describe("format", () => {
  it("formatBytes(0) returns \"0 B\"", () => {
    expect(formatBytes(0)).toBe("0 B")
  })

  it("formatBytes(1024) returns \"1.0 KB\"", () => {
    expect(formatBytes(1024)).toBe("1.0 KB")
  })

  it("formatBytes(1536) returns \"1.5 KB\"", () => {
    expect(formatBytes(1536)).toBe("1.5 KB")
  })

  it("formatBytes(1048576) returns \"1.0 MB\"", () => {
    expect(formatBytes(1048576)).toBe("1.0 MB")
  })

  it("formatBytes(null) returns \"--\"", () => {
    expect(formatBytes(null)).toBe("--")
  })

  it("formatRate(2048) returns \"2.0 KB/s\"", () => {
    expect(formatRate(2048)).toBe("2.0 KB/s")
  })

  it("formatRate(null) returns \"--\"", () => {
    expect(formatRate(null)).toBe("--")
  })

  it("formatPercent(50) returns \"50%\"", () => {
    expect(formatPercent(50)).toBe("50%")
  })

  it("formatPercent(150) returns \"100%\"", () => {
    expect(formatPercent(150)).toBe("100%")
  })

  it("formatPercent(null) returns \"--\"", () => {
    expect(formatPercent(null)).toBe("--")
  })

  it("makeBar(50) contains six \"█\" and six \"░\"", () => {
    const bar = makeBar(50)
    expect(bar.split("█").length - 1).toBe(6)
    expect(bar.split("░").length - 1).toBe(6)
  })

  it("makeBar(null) contains zero \"█\" and twelve \"░\"", () => {
    const bar = makeBar(null)
    expect(bar.split("█").length - 1).toBe(0)
    expect(bar.split("░").length - 1).toBe(12)
  })

  it("makeBar(100, 4) returns \"████\"", () => {
    expect(makeBar(100, 4)).toBe("████")
  })

  it("metricColor(theme, 95) returns the error color", () => {
    expect(metricColor(theme, 95)).toBe("error")
  })

  it("metricColor(theme, 75) returns the warning color", () => {
    expect(metricColor(theme, 75)).toBe("warning")
  })

  it("metricColor(theme, 10) returns the accent color", () => {
    expect(metricColor(theme, 10)).toBe("accent")
  })

  it("metricColor(theme, null) returns the faint color", () => {
    expect(metricColor(theme, null)).toBe("faint")
  })

  it("formatPercentPadded(9) returns \"  9%\"", () => {
    expect(formatPercentPadded(9)).toBe("  9%")
  })

  it("formatPercentPadded(47) returns \" 47%\"", () => {
    expect(formatPercentPadded(47)).toBe(" 47%")
  })

  it("formatPercentPadded(100) returns \"100%\"", () => {
    expect(formatPercentPadded(100)).toBe("100%")
  })

  it("formatPercentPadded(null) returns \"  --\"", () => {
    expect(formatPercentPadded(null)).toBe("  --")
  })

  it("thresholdCue(69) returns \"  \"", () => {
    expect(thresholdCue(69)).toBe("  ")
  })

  it("thresholdCue(70) returns \" !\"", () => {
    expect(thresholdCue(70)).toBe(" !")
  })

  it("thresholdCue(90) returns \"!!\"", () => {
    expect(thresholdCue(90)).toBe("!!")
  })

  it("formatShortPercent(47) returns \"47\"", () => {
    expect(formatShortPercent(47)).toBe("47")
  })

  it("formatShortPercent(null) returns \"--\"", () => {
    expect(formatShortPercent(null)).toBe("--")
  })

  it("formatTemp(49, \"celsius\") returns \"49°C\"", () => {
    expect(formatTemp(49, "celsius")).toBe("49°C")
  })

  it("formatTemp(49, \"fahrenheit\") returns \"120°F\"", () => {
    expect(formatTemp(49, "fahrenheit")).toBe("120°F")
  })

  it("formatTemp(null) returns \"--\"", () => {
    expect(formatTemp(null)).toBe("--")
  })

  it("tempCue(null) returns \"  \"", () => {
    expect(tempCue(null)).toBe("  ")
  })

  it("tempCue(79) returns \"  \"", () => {
    expect(tempCue(79)).toBe("  ")
  })

  it("tempCue(80) returns \" !\"", () => {
    expect(tempCue(80)).toBe(" !")
  })

  it("tempCue(95) returns \"!!\"", () => {
    expect(tempCue(95)).toBe("!!")
  })

  it("shortReason(\"linux only\") returns \"linux\"", () => {
    expect(shortReason("linux only")).toBe("linux")
  })

  it("shortReason(null) returns \"\"", () => {
    expect(shortReason(null)).toBe("")
  })
})

function snapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return {
    at: 0,
    cpuPercent: 10,
    memUsed: 1_000_000,
    memTotal: 8_000_000,
    memPercent: 12.5,
    swapUsed: 0,
    swapTotal: 0,
    swapPercent: null,
    rx: 2000,
    tx: 1000,
    rxRate: 100,
    txRate: 50,
    networkReason: null,
    diskUsed: 500,
    diskTotal: 1000,
    diskPercent: 50,
    diskPath: "/tmp",
    tempC: 49,
    tempSource: "pkg",
    tempReason: null,
    gpuName: null,
    gpuUtil: 20,
    gpuTempC: 40,
    gpuMemUsed: 0,
    gpuMemTotal: 0,
    gpuReason: "disabled",
    ...overrides,
  }
}

describe("displaySignature", () => {
  it("matches when raw values differ below display resolution (and at/diskPath differ)", () => {
    const a = snapshot({ at: 1, diskPath: "/a", cpuPercent: 10.2, memUsed: 1_000_000, rxRate: 100.1 })
    const b = snapshot({ at: 9999, diskPath: "/b", cpuPercent: 10.4, memUsed: 1_000_010, rxRate: 100.4 })
    expect(displaySignature(b, "celsius", false)).toBe(displaySignature(a, "celsius", false))
  })

  it("differs when a threshold cue flips even though the rounded percent is the same", () => {
    const below = snapshot({ cpuPercent: 69.9 })
    const above = snapshot({ cpuPercent: 70.1 })
    expect(formatPercentPadded(below.cpuPercent)).toBe(formatPercentPadded(above.cpuPercent))
    expect(displaySignature(above, "celsius", false)).not.toBe(displaySignature(below, "celsius", false))
  })

  it("differs when swap appears", () => {
    const noSwap = snapshot()
    const withSwap = snapshot({ swapTotal: 8_000_000, swapUsed: 0, swapPercent: 0 })
    expect(displaySignature(withSwap, "celsius", false)).not.toBe(displaySignature(noSwap, "celsius", false))
  })

  it("differs on reason changes", () => {
    const ok = snapshot()
    const tempDown = snapshot({ tempReason: "unavailable", tempC: null })
    const netDown = snapshot({ networkReason: "linux only", rxRate: null, txRate: null })
    expect(displaySignature(tempDown, "celsius", false)).not.toBe(displaySignature(ok, "celsius", false))
    expect(displaySignature(netDown, "celsius", false)).not.toBe(displaySignature(ok, "celsius", false))
  })

  it("ignores GPU fields while gpu is disabled and tracks them when enabled", () => {
    const a = snapshot({ gpuUtil: 20, gpuMemUsed: 100 })
    const b = snapshot({ gpuUtil: 80, gpuMemUsed: 999, gpuReason: null })
    expect(displaySignature(b, "celsius", false)).toBe(displaySignature(a, "celsius", false))
    expect(displaySignature(b, "celsius", true)).not.toBe(displaySignature(a, "celsius", true))
  })

  it("differs between celsius and fahrenheit", () => {
    const s = snapshot()
    expect(displaySignature(s, "fahrenheit", false)).not.toBe(displaySignature(s, "celsius", false))
  })
})
