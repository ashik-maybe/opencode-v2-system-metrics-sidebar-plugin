import type { Keymap } from "@opencode/plugin/tui/context"

export function registerCommands(keymap: Keymap, toggle: () => void): void {
  keymap.layer(() => ({
    mode: "global",
    commands: [
      {
        id: "system.toggle",
        title: "Toggle System metrics",
        palette: true,
        slash: { name: "sys" },
        run: toggle,
      },
    ],
  }))
}
