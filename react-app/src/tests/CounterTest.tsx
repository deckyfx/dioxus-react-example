import { useState, useEffect } from "react";
import { useRustIPC, useRustEventListener } from "@deckyfx/dioxus-react-bridge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface CounterResponse {
  count: number;
  action?: string;
}

export function CounterTest() {
  const { fetch, isReady } = useRustIPC();
  const [count, setCount] = useState<number | null>(null);
  const [lastAction, setLastAction] = useState<string>("");
  const [loading, setLoading] = useState(false);

  // Listen to real-time counter updates from Rust (event streaming)
  const counterEvent = useRustEventListener<CounterResponse>("rust:counter:update");

  // Update when event arrives
  useEffect(() => {
    if (counterEvent) {
      setCount(counterEvent.count);
      setLastAction(`event: ${counterEvent.action}`);
    }
  }, [counterEvent]);

  // Fetch initial value when bridge is ready
  useEffect(() => {
    if (!isReady) return;
    fetch<CounterResponse>("ipc://counter/value")
      .then((res) => setCount(res.body.count))
      .catch((err) => console.warn("Failed to get counter:", err));
  }, [isReady]);

  const handleAction = async (action: "increment" | "decrement" | "reset") => {
    setLoading(true);
    try {
      const url = action === "reset" ? "ipc://counter/reset" : `ipc://counter/${action}`;
      const response = await fetch<CounterResponse>(url, { method: "POST" });
      setCount(response.body.count);
      setLastAction(`response: ${response.body.action}`);
    } catch (err) {
      console.error(`Counter ${action} error:`, err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Counter</CardTitle>
        <CardDescription>
          Tests state management + <code className="text-xs bg-muted px-1 rounded">useRustEventListener</code> for real-time event updates
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 items-center">
        <div className="text-5xl font-bold tabular-nums py-4">
          {count ?? "..."}
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => handleAction("decrement")}
            disabled={loading}
            variant="destructive"
            size="lg"
          >
            -1
          </Button>
          <Button
            onClick={() => handleAction("increment")}
            disabled={loading}
            variant="default"
            size="lg"
          >
            +1
          </Button>
          <Button
            onClick={() => handleAction("reset")}
            disabled={loading}
            variant="secondary"
            size="lg"
          >
            Reset
          </Button>
        </div>
        {lastAction && (
          <p className="text-xs text-muted-foreground">
            Last: <code className="bg-muted px-1 rounded">{lastAction}</code>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
