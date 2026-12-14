/** @jsxImportSource @opentui/solid */
/** @jsxRuntime automatic */
import { Show, onCleanup, createEffect, createSignal } from "solid-js"
import { Plugin } from "@opencode/plugin/tui"
import { TextAttributes } from "@opentui/core"
import { createMetricsCollector } from "./metrics"
import { formatBytes, formatRate, formatPercentPadded, thresholdCue, formatShortPercent, makeBar, formatTemp, tempCue, shortReason, displaySignature } from "./format"
import { loadConfig, type MetricConfig } from "./config"
import { metricColor } from "./theme"
import { createMetricState } from "./state"
import { registerCommands } from "./keymap"
import type { Snapshot, MetricTheme, MetricState } from "./types"

export default Plugin.define({
  id: "ashik.system-metrics.tui",
  setup(context) {
    const path = context.location?.directory ?? context.data.location.default().directory
    const config = loadConfig()
    const collector = createMetricsCollector(path, config)
    const state = createMetricState(context.storage)
    registerCommands(context.keymap, state.toggle)
    return context.ui.slot({
      prepend: "sidebar.content",
      render: () => <View context={context} collector={collector} state={state} config={config} />,
    })
  },
})

function View(props: { context: any; collector: { sample(): Snapshot }; state: MetricState; config: MetricConfig }) {
  const [snapshot, setSnapshot] = createSignal<Snapshot | null>(null)

  let lastSignature: string | null = null
  function tick() {
    if (props.state.collapsed()) return
    const next = props.collector.sample()
    const signature = displaySignature(next, props.config.temperatureUnit, props.config.gpu)
    if (signature === lastSignature) return
    lastSignature = signature
    setSnapshot(next)
    props.context.renderer.requestRender()
  }

  let timer: ReturnType<typeof setInterval> | undefined
  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = undefined
    }
  }
  createEffect(() => {
    if (props.state.collapsed()) {
      stop()
      return
    }
    tick()
    stop()
    timer = setInterval(tick, props.config.intervalMs)
  })
  onCleanup(stop)

  const s = () => snapshot()
  const theme = () => props.context.theme as MetricTheme

  return (
    <box width="100%" flexDirection="column">
      <box
        ref={(node: any) => {
          node.onMouseDown = props.state.toggle
        }}
      >
        <text fg={theme().text.base} attributes={TextAttributes.BOLD}>
          {props.state.collapsed() ? "▶ System" : "▼ System"}
        </text>
      </box>
      <Show
        when={!props.state.collapsed()}
        fallback={
          <text fg={theme().text.muted}>
            {`C${formatShortPercent(s()?.cpuPercent ?? null)} M${formatShortPercent(s()?.memPercent ?? null)}${(s()?.swapTotal ?? 0) > 0 ? ` S${formatShortPercent(s()?.swapPercent ?? null)}` : ""} D${formatShortPercent(s()?.diskPercent ?? null)}`}
          </text>
        }
      >
        <text fg={metricColor(theme(), s()?.cpuPercent ?? null)}>
          {`CPU  ${formatPercentPadded(s()?.cpuPercent ?? null)}${thresholdCue(s()?.cpuPercent ?? null)} ${makeBar(s()?.cpuPercent ?? null)}`}
        </text>
        <text fg={theme().text.muted}>
          {s()?.tempReason ? `     TEMP -- (${shortReason(s()?.tempReason)})` : `     TEMP ${formatTemp(s()?.tempC ?? null, props.config.temperatureUnit)}${tempCue(s()?.tempC)}`}
        </text>
        <Show when={props.config.gpu}>
          <Show
            when={s()?.gpuReason && s()?.gpuReason !== "disabled"}
            fallback={
              <>
                <text fg={theme().text.base}>
                  {s()?.gpuReason && s()?.gpuReason !== "disabled" ? `GPU  -- (${s()?.gpuReason})` : `GPU  ${formatPercentPadded(s()?.gpuUtil ?? null)}${thresholdCue(s()?.gpuUtil ?? null)} ${makeBar(s()?.gpuUtil ?? null)}`}
                </text>
                <text fg={theme().text.muted}>
                  {`     TEMP ${formatTemp(s()?.gpuTempC ?? null, props.config.temperatureUnit)}${tempCue(s()?.gpuTempC)}`}
                </text>
                <text fg={theme().text.muted}>
                  {`     VRAM ${formatBytes(s()?.gpuMemUsed ?? 0)} / ${formatBytes(s()?.gpuMemTotal ?? 0)}`}
                </text>
              </>
            }
          >
            <text fg={theme().text.base}>
              {`GPU  -- (${shortReason(s()?.gpuReason)})`}
            </text>
          </Show>
        </Show>
        <text fg={metricColor(theme(), s()?.memPercent ?? null)}>
          {`MEM  ${formatPercentPadded(s()?.memPercent ?? null)}${thresholdCue(s()?.memPercent ?? null)} ${makeBar(s()?.memPercent ?? null)}`}
        </text>
        <text fg={theme().text.muted}>
          {`     ${formatBytes(s()?.memUsed ?? 0)} / ${formatBytes(s()?.memTotal ?? 0)}`}
        </text>
        <Show when={(s()?.swapTotal ?? 0) > 0}>
          <text fg={metricColor(theme(), s()?.swapPercent ?? null)}>
            {`SWP  ${formatPercentPadded(s()?.swapPercent ?? null)}${thresholdCue(s()?.swapPercent ?? null)} ${makeBar(s()?.swapPercent ?? null)}`}
          </text>
          <text fg={theme().text.muted}>
            {`     ${formatBytes(s()?.swapUsed ?? 0)} / ${formatBytes(s()?.swapTotal ?? 0)}`}
          </text>
        </Show>
        <text fg={metricColor(theme(), s()?.diskPercent ?? null)}>
          {`DSK  ${formatPercentPadded(s()?.diskPercent ?? null)}${thresholdCue(s()?.diskPercent ?? null)} ${makeBar(s()?.diskPercent ?? null)}`}
        </text>
        <text fg={theme().text.muted}>
          {`     ${formatBytes(s()?.diskUsed ?? 0)} / ${formatBytes(s()?.diskTotal ?? 0)}`}
        </text>
        <text fg={theme().text.base}>
          {s()?.networkReason ? `NET  -- (${shortReason(s()?.networkReason)})` : `NET  ↓ ${formatRate(s()?.rxRate ?? null)}  ↑ ${formatRate(s()?.txRate ?? null)}`}
        </text>
        <text fg={theme().text.muted}>
          {`     TOT  ↓ ${formatBytes(s()?.rx ?? 0)}  ↑ ${formatBytes(s()?.tx ?? 0)}`}
        </text>
      </Show>
    </box>
  )
}
