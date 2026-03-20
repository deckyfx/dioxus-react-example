/**
 * Entry point for the React app inside Dioxus webview.
 *
 * Wraps the app with IPCReady (waits for window.dioxusBridge)
 * and RustIPCProvider (provides useRustIPC context).
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { IPCReady, RustIPCProvider } from "@deckyfx/dioxus-react-bridge";
import "@deckyfx/dioxus-react-bridge/global";
import { App } from "./App";

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <IPCReady fallback={<div style={{ padding: "2rem", textAlign: "center", color: "#888" }}>Waiting for IPC bridge...</div>}>
      <RustIPCProvider>
        <App />
      </RustIPCProvider>
    </IPCReady>
  </StrictMode>
);

if (import.meta.hot) {
  const root = (import.meta.hot.data.root ??= createRoot(elem));
  root.render(app);
} else {
  createRoot(elem).render(app);
}
