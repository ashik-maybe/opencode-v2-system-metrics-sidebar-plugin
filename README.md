# OpenCode V2 System Metrics Sidebar Plugin

This plugin shows CPU, memory, swap, network, and disk use in the OpenCode TUI sidebar. It uses the active theme. It starts no subprocesses by default.

![OpenCode TUI with the System metrics sidebar](assets/tui.png)

![System metrics sidebar detail](assets/sidebar.png)

## Features

- CPU use as a percent and a text bar.
- Memory use, total memory, and a text bar.
- Swap use, total swap, and a text bar. Hidden when no swap is configured.
- Network download and upload rates in bytes per second.
- Disk use, total usable space, and a text bar.
- A collapsible section at the top of the right sidebar.
- Polls every five seconds by default (configurable) and runs no timer while collapsed.
- A `▼ System` header. Click the header to toggle the section.
- A `/sys` command and a palette command named `Toggle System metrics`.
- Colors from the active OpenCode theme. Warning at 70 percent. Error at 90 percent.
- CPU package temperature with a 10-second cache. Unsupported systems show a reason.
- Temperature cues use ! at 80 degrees Celsius and !! at 95 degrees Celsius.
- Opt-in GPU metrics through nvidia-smi or rocm-smi. Off by default.

## Requirements

- OpenCode V2.
- Linux with `/proc` and `statfs`. Other systems show `--` for unavailable values.
- GPU metrics need nvidia-smi or rocm-smi. AMD sysfs is used first when available.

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

## Configuration

The plugin reads one JSON file at TUI startup.

```json
{
  "temperatureUnit": "celsius",
  "gpu": true,
  "intervalMs": 5000
}
```

- `temperatureUnit` accepts `celsius` or `fahrenheit`.
- `gpu` accepts `true` or `false`. Default is `false`.
- `intervalMs` sets the poll interval in milliseconds. Default is `5000`, clamped to 1000–30000.
- GPU polling runs every 60 seconds and may start a subprocess with a two-second timeout.
- The plugin uses `OPENCODE_CONFIG_DIR/system-metrics.json` when that variable is set.
- Otherwise, it uses `XDG_CONFIG_HOME/opencode/system-metrics.json`.
- Otherwise, it uses `~/.config/opencode/system-metrics.json`.
- Unsupported metric reasons use short text such as (linux).
- You need a fresh TUI after config edits.

## Resource use

- The plugin reads `/proc/stat`, `/proc/meminfo`, and `/proc/net/dev` every `intervalMs` (default five seconds) while expanded.
- Disk `statfs` results are cached for 30 seconds.
- The plugin runs one timer while expanded and no timer while collapsed. The first sample has no CPU or network rate.
- The plugin stops its timer when the TUI closes the view or the section is collapsed.
- Thermal source discovery happens on the first sample. Thermal reads are cached for 10 seconds.
- GPU reads are cached for 60 seconds and only happen when gpu is true.

## Development

```bash
bun test
```

```bash
bun scripts/smoke.ts
```

## License

MIT.
