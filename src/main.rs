use dioxus::prelude::*;
use deckyfx_dioxus_ipc_bridge::prelude::*;
use deckyfx_dioxus_react_integration::prelude::*;
use serde_json::json;
use std::sync::atomic::{AtomicI32, Ordering};
use std::time::Duration;

/// React bundle asset — built from react-app/ via `bun run build`
const REACT_BUNDLE: Asset = asset!("/assets/react/bundle.js");

/// Global counter state (atomic for thread safety)
static COUNTER: AtomicI32 = AtomicI32::new(0);

fn main() {
    dioxus::launch(App);
}

#[component]
fn App() -> Element {
    // 1. Create IPC bridge with 30s timeout
    let bridge = IpcBridge::builder()
        .timeout(Duration::from_secs(30))
        .build();

    // 2. Set up router with all route handlers
    let router = use_signal(|| {
        IpcRouter::builder()
            .route("POST", "/ping", Box::new(PingHandler))
            .route("POST", "/greeting/:name", Box::new(GreetingHandler))
            .route("POST", "/echo", Box::new(EchoHandler))
            .route("POST", "/counter/increment", Box::new(CounterIncrementHandler))
            .route("POST", "/counter/decrement", Box::new(CounterDecrementHandler))
            .route("GET", "/counter/value", Box::new(CounterValueHandler))
            .route("POST", "/counter/reset", Box::new(CounterResetHandler))
            .build()
    });

    // 3. Initialize bridge, start router, and emit heartbeat events
    use_effect(move || {
        // Start the IPC router message loop
        router.read().start();

        // Emit periodic heartbeat events to React
        spawn(async move {
            let mut count: u64 = 0;
            loop {
                tokio::time::sleep(Duration::from_secs(2)).await;
                count += 1;

                deckyfx_dioxus_ipc_bridge::bridge::emit(
                    "rust:heartbeat",
                    json!({
                        "timestamp": chrono::Utc::now().to_rfc3339(),
                        "message": format!("Heartbeat #{}", count),
                        "count": count
                    }),
                );
            }
        });
    });

    // 4. Generate bridge script and render
    let bridge_script = bridge.generate_script();

    rsx! {
        // Inject IPC bridge script BEFORE React loads
        script { dangerous_inner_html: "{bridge_script}" }

        // Mount React app
        ReactContainer {
            bundle: REACT_BUNDLE,
            mount_id: "react-root".to_string()
        }
    }
}

// ========== Route Handlers ==========

/// Ping-pong handler — returns server timestamp
struct PingHandler;

impl RouteHandler for PingHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let timestamp = chrono::Utc::now().to_rfc3339();
        let client_time = req
            .body
            .as_ref()
            .and_then(|b| match b {
                RequestBody::Json(json) => json.get("timestamp").and_then(|t| t.as_str()),
                _ => None,
            })
            .unwrap_or("unknown");

        Ok(IpcResponse::ok(json!({
            "message": "pong",
            "server_timestamp": timestamp,
            "client_timestamp": client_time
        })))
    }
}

/// Greeting handler — uses path params and query params
struct GreetingHandler;

impl RouteHandler for GreetingHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let name = req
            .path_param("name")
            .ok_or_else(|| IpcError::BadRequest("Missing name parameter".to_string()))?;

        let language = req
            .query_param("lang")
            .map(|s| s.as_str())
            .unwrap_or("en");

        let greeting = match language {
            "es" => format!("Hola, {}!", name),
            "fr" => format!("Bonjour, {}!", name),
            "de" => format!("Hallo, {}!", name),
            "ja" => format!("こんにちは、{}!", name),
            _ => format!("Hello, {}!", name),
        };

        Ok(IpcResponse::ok(json!({
            "greeting": greeting,
            "name": name,
            "language": language
        })))
    }
}

/// Echo handler — returns transformed versions of the input message
struct EchoHandler;

impl RouteHandler for EchoHandler {
    fn handle(&self, req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let message = req
            .body
            .as_ref()
            .and_then(|b| match b {
                RequestBody::Json(json) => json.get("message").and_then(|m| m.as_str()),
                _ => None,
            })
            .unwrap_or("(empty message)");

        Ok(IpcResponse::ok(json!({
            "echo": message,
            "length": message.len(),
            "reversed": message.chars().rev().collect::<String>(),
            "uppercase": message.to_uppercase(),
            "word_count": message.split_whitespace().count()
        })))
    }
}

/// Counter increment handler
struct CounterIncrementHandler;

impl RouteHandler for CounterIncrementHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let new_value = COUNTER.fetch_add(1, Ordering::SeqCst) + 1;

        // Broadcast counter update to all React listeners
        deckyfx_dioxus_ipc_bridge::bridge::emit(
            "rust:counter:update",
            json!({
                "count": new_value,
                "action": "increment"
            }),
        );

        Ok(IpcResponse::ok(json!({
            "count": new_value,
            "action": "increment"
        })))
    }
}

/// Counter decrement handler
struct CounterDecrementHandler;

impl RouteHandler for CounterDecrementHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let new_value = COUNTER.fetch_sub(1, Ordering::SeqCst) - 1;

        deckyfx_dioxus_ipc_bridge::bridge::emit(
            "rust:counter:update",
            json!({
                "count": new_value,
                "action": "decrement"
            }),
        );

        Ok(IpcResponse::ok(json!({
            "count": new_value,
            "action": "decrement"
        })))
    }
}

/// Counter value handler (GET)
struct CounterValueHandler;

impl RouteHandler for CounterValueHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        let value = COUNTER.load(Ordering::SeqCst);
        Ok(IpcResponse::ok(json!({ "count": value })))
    }
}

/// Counter reset handler
struct CounterResetHandler;

impl RouteHandler for CounterResetHandler {
    fn handle(&self, _req: &EnrichedRequest) -> Result<IpcResponse, IpcError> {
        COUNTER.store(0, Ordering::SeqCst);

        deckyfx_dioxus_ipc_bridge::bridge::emit(
            "rust:counter:update",
            json!({
                "count": 0,
                "action": "reset"
            }),
        );

        Ok(IpcResponse::ok(json!({
            "count": 0,
            "action": "reset"
        })))
    }
}
