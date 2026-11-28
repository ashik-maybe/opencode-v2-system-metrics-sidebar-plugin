import type { Storage } from "@opencode/plugin/tui/context"
import type { MetricState } from "./types"

export function createMetricState(storage: Storage): MetricState {
  const [settings, updateSettings] = storage.store("system-metrics", {
    initial: { collapsed: false },
  })

  return {
    collapsed() {
      return settings.collapsed
    },
    toggle() {
      void updateSettings((draft) => {
        draft.collapsed = !draft.collapsed
      })
    },
  }
}
