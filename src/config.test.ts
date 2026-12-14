import { describe, expect, test } from "bun:test"
import { configPath, DEFAULT_CONFIG, parseConfig } from "./config"

describe("config", () => {
  test('parseConfig(\'{"temperatureUnit":"fahrenheit","gpu":true}\') returns fahrenheit and true', () => {
    expect(parseConfig('{"temperatureUnit":"fahrenheit","gpu":true}')).toEqual({
      temperatureUnit: "fahrenheit",
      gpu: true,
      intervalMs: 5000,
    })
  })

  test('parseConfig("not json") returns the defaults', () => {
    expect(parseConfig("not json")).toEqual(DEFAULT_CONFIG)
  })

  test('parseConfig("{}") returns the defaults', () => {
    expect(parseConfig("{}")).toEqual(DEFAULT_CONFIG)
  })

  test('parseConfig(\'{"intervalMs":2000}\') returns 2000', () => {
    expect(parseConfig('{"intervalMs":2000}').intervalMs).toBe(2000)
  })

  test("parseConfig clamps intervalMs to 1000..60000", () => {
    expect(parseConfig('{"intervalMs":10}').intervalMs).toBe(1000)
    expect(parseConfig('{"intervalMs":45000}').intervalMs).toBe(45_000)
    expect(parseConfig('{"intervalMs":999999}').intervalMs).toBe(60_000)
  })

  test("parseConfig falls back to the default intervalMs for non-numbers", () => {
    expect(parseConfig('{"intervalMs":"fast"}').intervalMs).toBe(5000)
    expect(parseConfig('{"intervalMs":null}').intervalMs).toBe(5000)
  })

  test("configPath() ends with system-metrics.json", () => {
    expect(configPath().endsWith("system-metrics.json")).toBe(true)
  })
})
