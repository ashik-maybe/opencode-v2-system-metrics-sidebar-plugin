import { describe, expect, test } from "bun:test"
import { configPath, DEFAULT_CONFIG, parseConfig } from "./config"

describe("config", () => {
  test('parseConfig(\'{"temperatureUnit":"fahrenheit","gpu":true}\') returns fahrenheit and true', () => {
    expect(parseConfig('{"temperatureUnit":"fahrenheit","gpu":true}')).toEqual({
      temperatureUnit: "fahrenheit",
      gpu: true,
    })
  })

  test('parseConfig("not json") returns the defaults', () => {
    expect(parseConfig("not json")).toEqual(DEFAULT_CONFIG)
  })

  test('parseConfig("{}") returns the defaults', () => {
    expect(parseConfig("{}")).toEqual(DEFAULT_CONFIG)
  })

  test("configPath() ends with system-metrics.json", () => {
    expect(configPath().endsWith("system-metrics.json")).toBe(true)
  })
})
