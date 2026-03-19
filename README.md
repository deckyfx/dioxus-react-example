# dioxus-react-example

> **DEPRECATED** — This repository is moving to [dx-react/example](https://github.com/dx-react/example). This repo will be archived once the migration is complete.

Complete working example demonstrating **React + TypeScript** running inside a **Dioxus desktop** webview with bidirectional IPC communication.

## What This Demonstrates

- **React frontend** with Tailwind CSS and shadcn/ui components
- **Rust backend** with IPC route handlers (ping, greeting, echo, counter)
- **Event streaming** from Rust to React (heartbeat emitter)
- **Folder asset loading** via `asset!()` + `metadata.json` manifest
- **`<base href>` injection** for correct relative asset resolution
- **Symlink workflow** — React build output symlinked into Dioxus assets (no copying)

## Project Structure

```
dioxus-react-example/
├── Cargo.toml                # Dioxus desktop app
├── Dioxus.toml               # Dioxus config (desktop platform)
├── src/
│   └── main.rs               # Rust app with IPC bridge, router, route handlers
├── assets/
│   └── react → react-app/dist  # Symlink to React build output
└── react-app/                # React/TypeScript source
    ├── package.json
    ├── tsconfig.json
    ├── build.ts              # Bun build script (HTML entrypoints + Tailwind)
    ├── copy-to-dioxus.ts     # Post-build: generates metadata.json + symlink
    └── src/
        ├── index.html        # HTML entrypoint
        ├── frontend.tsx      # React entry (mounts to #root)
        ├── App.tsx           # Main app component
        ├── APITester.tsx     # API tester component
        └── components/ui/    # shadcn/ui components
```

## Prerequisites

- [Rust](https://rustup.rs/) (stable)
- [Dioxus CLI](https://dioxuslabs.com/learn/0.7/getting_started) (`dx`)
- [Bun](https://bun.sh/) (v1.0+)

## Getting Started

### 1. Build the React app

```bash
cd react-app
bun install
bun run build:dioxus
```

This builds the React app, generates `metadata.json`, and symlinks `assets/react` to `react-app/dist`.

### 2. Run the Dioxus desktop app

```bash
cd ..
dx serve --platform desktop
```

### Development (watch mode)

In separate terminals:

```bash
# Terminal 1: Watch React changes
cd react-app && bun run dev

# Terminal 2: Run Dioxus
dx serve --platform desktop
```

## Rust Route Handlers

| Route | Method | Description |
|-------|--------|-------------|
| `/ping` | POST | Basic request/response with timestamps |
| `/greeting/:name` | POST | Path parameters + `?lang=` query param |
| `/echo` | POST | JSON body parsing + string transformations |
| `/counter/increment` | POST | Atomic state + event broadcast |
| `/counter/decrement` | POST | Atomic state + event broadcast |
| `/counter/value` | GET | Read current counter value |
| `/counter/reset` | POST | Reset counter + event broadcast |

Plus a **heartbeat emitter** that pushes events to React every 2 seconds.

## How It Works

1. **Build** — Bun builds the React app to `dist/` with hashed chunks
2. **Manifest** — `copy-to-dioxus.ts` generates `metadata.json` listing the chunk filenames
3. **Symlink** — `assets/react` symlinks to `react-app/dist` (copy on Windows)
4. **Rust** — `ReactApp` component reads the manifest, injects `<base href>`, loads CSS/JS
5. **Bridge** — IPC bridge script injected before React loads, enabling `window.dioxusBridge`

## Related

- [dioxus-ipc-bridge](https://github.com/deckyfx/LearningDioxus) — HTTP-like IPC bridge for Rust <-> JS
- [dioxus-react-integration](https://github.com/deckyfx/LearningDioxus) — `ReactApp` component for Dioxus
- [dioxus-react-bridge](https://github.com/deckyfx/dioxus-react-bridge) — React hooks for IPC (`useRustIPC`, `useRustEventListener`)
- [Dioxus](https://dioxuslabs.com/) — Rust GUI framework

