import { readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

export type MetricConfig = { temperatureUnit: "celsius" | "fahrenheit"; gpu: boolean }

export const DEFAULT_CONFIG: MetricConfig = { temperatureUnit: "celsius", gpu: false }

export function configPath(): string {
  const dir = process.env.OPENCODE_CONFIG_DIR
  if (dir) return join(dir, "system-metrics.json")

  const base = process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config")
  return join(base, "opencode", "system-metrics.json")
}

export function parseConfig(text: string): MetricConfig {
  try {
    const value = JSON.parse(text) as Record<string, unknown>
    return {
      temperatureUnit: value.temperatureUnit === "fahrenheit" ? "fahrenheit" : "celsius",
      gpu: value.gpu === true,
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
