/** @jsxImportSource @opentui/solid */
/** @jsxRuntime automatic */
import { Plugin } from "@opencode/plugin/tui"
import { TextAttributes } from "@opentui/core"

export default Plugin.define({
  id: "ash.system-metrics.tui",
  setup(context) {
    return context.ui.slot({
      prepend: "sidebar.content",
      render: () => (
        <text fg={context.theme.text.base} attributes={TextAttributes.BOLD}>
          ▼ System
        </text>
      ),
    })
  },
})