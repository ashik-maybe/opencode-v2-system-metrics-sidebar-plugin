import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

export type MetricConfig = { temperatureUnit: "celsius" | "fahrenheit"; gpu: boolean; intervalMs: number }

export const DEFAULT_CONFIG: MetricConfig = { temperatureUnit: "celsius", gpu: false, intervalMs: 5000 }

export function configPath(): string {
  const dir = process.env.OPENCODE_CONFIG_DIR
  if (dir) return join(dir, "system-metrics.json")

  const base = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config")
  return join(base, "opencode", "system-metrics.json")
}

function parseIntervalMs(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_CONFIG.intervalMs
  return Math.min(60_000, Math.max(1000, Math.round(value)))
}

export function parseConfig(text: string): MetricConfig {
  try {
    const value = JSON.parse(text) as Record<string, unknown>
    return {
      temperatureUnit: value.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius",
      gpu: value.gpu === true,
      intervalMs: parseIntervalMs(value.intervalMs),
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

export function loadConfig(): MetricConfig {
  try {
    return parseConfig(readFileSync(configPath(), "utf8"))
  } catch {
    return DEFAULT_CONFIG
  }
}
