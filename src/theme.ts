import type { MetricColor, MetricTheme } from "./types"

export function metricColor(theme: MetricTheme, value: number | null | undefined): MetricColor {
  if (value == null || !Number.isFinite(value)) return theme.text.faint

  const clamped = Math.min(100, Math.max(0, value))

  if (clamped >= 90) return theme.text.feedback.error.base
  if (clamped >= 70) return theme.text.feedback.warning.base
  return theme.hue.accent[200]
}
