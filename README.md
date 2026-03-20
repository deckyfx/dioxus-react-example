# dioxus-react-example

> **DEPRECATED** — This repository is moving to [dx-react/example](https://github.com/dx-react/example). This repo will be archived once the migration is complete.

> **Compatibility**: Currently tested with **Dioxus 0.7.3**

Complete working example demonstrating **React + TypeScript** running inside a **Dioxus** webview with bidirectional IPC communication. Works on **desktop**, **web (WASM)**, and **Android**.

![Desktop Screenshot](showcase/bun-stack-desktop.png)

## What This Demonstrates

- **React frontend** with Tailwind CSS and shadcn/ui components
- **Rust backend** with IPC route handlers (ping, greeting, echo, counter)
- **Event streaming** from Rust to React (heartbeat emitter)
- **Folder asset loading** via `asset!()` + `metadata.json` manifest
- **`<base href>` injection** for correct relative asset resolution in webview
- **Symlink workflow** — React build output symlinked into Dioxus assets (no copying)
- **Cross-platform** — desktop, web (WASM), and Android from one codebase

## Project Structure

```
dioxus-react-example/
├── Cargo.toml                # Dioxus app config
├── Dioxus.toml               # Dioxus platform config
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
        └── components/ui/    # shadcn/ui components
```

## Dependencies

**Rust** (`Cargo.toml`):

```toml
[dependencies]
dioxus = "0.7"
deckyfx-dioxus-ipc-bridge = "0.2.0"
deckyfx-dioxus-ipc-bridge-macros = "0.2.0"
deckyfx-dioxus-react-integration = "0.2.1"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
```

**React** (`react-app/package.json`):

```bash
bun add @deckyfx/dioxus-react-bridge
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

### 2. Run the Dioxus app

```bash
cd ..

# Desktop
dx serve --platform desktop

# Web (WASM)
dx serve --platform web

# Android
dx serve --platform android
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

## Multi-Platform Support

### Desktop (default)

Works out of the box. Dependencies in `Cargo.toml`:

```toml
[dependencies]
dioxus = "0.7"
deckyfx-dioxus-ipc-bridge = "0.2"
deckyfx-dioxus-react-integration = "0.2"
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"

[target.'cfg(not(target_arch = "wasm32"))'.dependencies]
tokio = { version = "1", features = ["time"] }
chrono = "0.4"

[features]
default = ["desktop"]
desktop = ["dioxus/desktop"]
```

### Web (WASM)

Requires additional WASM-compatible dependencies:

```toml
[target.'cfg(target_arch = "wasm32")'.dependencies]
js-sys = "0.3"
gloo-timers = { version = "0.3", features = ["futures"] }

[features]
web = ["dioxus/web"]
```

**Important**: The `uuid` crate (used by ipc-bridge) must include the `js` feature for WASM builds. This is already configured in the bridge's `Cargo.toml`.

### Android / Mobile

```toml
[features]
mobile = ["dioxus/mobile"]
```

### Platform-Conditional Code

Use `#[cfg]` to handle platform differences in `main.rs`:

```rust
/// Platform-agnostic timestamp helper
fn get_timestamp() -> String {
    #[cfg(not(target_arch = "wasm32"))]
    { chrono::Utc::now().to_rfc3339() }

    #[cfg(target_arch = "wasm32")]
    { js_sys::Date::new_0().to_iso_string().as_string().unwrap_or_default() }
}

// Desktop: tokio sleep
#[cfg(not(target_arch = "wasm32"))]
tokio::time::sleep(Duration::from_secs(2)).await;

// Web: gloo_timers
#[cfg(target_arch = "wasm32")]
{
    use gloo_timers::future::TimeoutFuture;
    TimeoutFuture::new(2000).await;
}
```

## Known Issues & Fixes

### Incompatible Crates for Web and Native

Some Rust crates only work on native targets, while others are WASM-only. If you want to support both platforms, you need to install the WASM-compatible alternatives and use `#[cfg(target_arch = "wasm32")]` to select the right one at compile time.

| Native crate | WASM alternative | Purpose |
|---|---|---|
| `tokio::time::sleep` | `gloo_timers::future::TimeoutFuture` | Async timers/delays |
| `chrono::Utc::now()` | `js_sys::Date::new_0()` | Timestamps |
| `uuid` (default) | `uuid` with `js` feature | Random UUID generation |

See the [Platform-Conditional Code](#platform-conditional-code) section above for examples.

### Dioxus Dev Server Log Noise

The dev server logs `Error parsing message from web` for `console.log` calls with object arguments — it expects strings only. Fix: stringify objects before logging (`JSON.stringify(data)` instead of passing objects directly).

### IPC Race Condition on Web

React may mount before `window.dioxusBridge` is injected. Always check `isReady` from `useRustIPC()` before making IPC calls:

```tsx
const { fetch, isReady } = useRustIPC();

useEffect(() => {
  if (!isReady) return;
  fetch("ipc://counter/value").then(/* ... */);
}, [isReady]);
```

## Related

- [deckyfx/dioxus-ipc-bridge](https://github.com/deckyfx/dioxus-ipc-bridge) — HTTP-like IPC bridge for Rust ↔ JS
- [deckyfx/dioxus-ipc-bridge-macros](https://github.com/deckyfx/dioxus-ipc-bridge-macros) — Proc macros for `#[ipc_route]`
- [deckyfx/dioxus-react-integration](https://github.com/deckyfx/dioxus-react-integration) — `ReactApp` component for Dioxus
- [deckyfx/dioxus-react-bridge](https://github.com/deckyfx/dioxus-react-bridge) — React hooks for IPC (`useRustIPC`, `useRustEventListener`)
- [Dioxus](https://dioxuslabs.com/) — Rust GUI framework

## License

MIT
