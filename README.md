# OpenCode V2 System Metrics Sidebar Plugin

This plugin shows CPU, memory, network, and disk use in the OpenCode TUI sidebar. It uses the active theme. It does not start subprocesses.

## Features

- CPU use as a percent and a text bar.
- Memory use, total memory, and a text bar.
- Network download and upload rates in bytes per second.
- Disk use, total usable space, and a text bar for the current project filesystem.
- A collapsible section at the top of the right sidebar.
- A `▼ System` header. Click the header to toggle the section.
- A `/sys` command and a palette command named `Toggle System metrics`.
- Colors from the active OpenCode theme. Warning at 70 percent. Error at 90 percent.

## Requirements

- OpenCode V2.
- Linux with `/proc` and `statfs`. Other systems show `--` for unavailable values.

## Install

```bash
opencode plugin add github:ashik-maybe/opencode-v2-system-metrics-sidebar-plugin
```

The command installs the package as a global OpenCode plugin.

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": ["github:ashik-maybe/opencode-v2-system-metrics-sidebar-plugin"]
}
```

## Use

- Open a fresh TUI. The section appears at the top of the right sidebar.
- Click the header or run `/sys` to collapse it.
- The plugin stops polling while the section is collapsed.

## Resource use

- The plugin reads `/proc/stat`, `/proc/meminfo`, and `/proc/net/dev` every two seconds.
- The plugin calls `statfs` every two seconds.
- The plugin starts one timer. The first sample has no CPU or network rate.
- The plugin stops its timer when the TUI closes the view.

## Development

```bash
bun test
```

```bash
bun scripts/smoke.ts
```

## License

MIT.
