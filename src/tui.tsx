/** @jsxImportSource @opentui/solid */
/** @jsxRuntime automatic */
import { onCleanup, onMount, createSignal } from "solid-js"
import { Plugin } from "@opencode/plugin/tui"
import { TextAttributes } from "@opentui/core"
import { createMetricsCollector } from "./metrics"
import { formatBytes, formatRate, formatPercent, makeBar } from "./format"
import { metricColor } from "./theme"
import type { Snapshot, MetricTheme } from "./types"

export default Plugin.define({
  id: "ash.system-metrics.tui",
  setup(context) {
    const path = context.location?.directory ?? context.data.location.default().directory
    const collector = createMetricsCollector(path)
    return context.ui.slot({
      prepend: "sidebar.content",
      render: () => <View context={context} collector={collector} />,
    })
  },
})

function View(props: { context: any; collector: { sample(): Snapshot } }) {
  const [snapshot, setSnapshot] = createSignal<Snapshot | null>(null)

  function tick() {
    setSnapshot(props.collector.sample())
    props.context.renderer.requestRender()
  }

  let timer: ReturnType<typeof setInterval> | undefined
  onMount(() => {
    tick()
    timer = setInterval(tick, 2000)
  })
  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  const s = () => snapshot()
  const theme = () => props.context.theme as MetricTheme

  return (
    <box width="100%" flexDirection="column">
      <text fg={theme().text.base} attributes={TextAttributes.BOLD}>
        ▼ System
      </text>
      <text fg={metricColor(theme(), s()?.cpuPercent ?? null)}>
        CPU  {formatPercent(s()?.cpuPercent ?? null)} {makeBar(s()?.cpuPercent ?? null)}
      </text>
      <text fg={metricColor(theme(), s()?.memPercent ?? null)}>
        MEM  {formatPercent(s()?.memPercent ?? null)} {makeBar(s()?.memPercent ?? null)}
      </text>
      <text fg={theme().text.muted}>
        {formatBytes(s()?.memUsed ?? 0)} / {formatBytes(s()?.memTotal ?? 0)}
      </text>
      <text fg={theme().text.base}>
        NET  ↓ {formatRate(s()?.rxRate ?? null)}  ↑ {formatRate(s()?.txRate ?? null)}
      </text>
      <text fg={metricColor(theme(), s()?.diskPercent ?? null)}>
        DSK  {formatPercent(s()?.diskPercent ?? null)} {makeBar(s()?.diskPercent ?? null)}
      </text>
      <text fg={theme().text.muted}>
        {formatBytes(s()?.diskUsed ?? 0)} / {formatBytes(s()?.diskTotal ?? 0)}
      </text>
    </box>
  )
}