import { useState, useEffect } from "react";
import { useRustEventListener } from "@deckyfx/dioxus-react-bridge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface HeartbeatData {
  timestamp: string;
  message: string;
  count: number;
}

const MAX_LOG = 10;

export function HeartbeatMonitor() {
  const heartbeat = useRustEventListener<HeartbeatData>("rust:heartbeat");
  const [log, setLog] = useState<HeartbeatData[]>([]);

  useEffect(() => {
    if (heartbeat) {
      setLog((prev) => [heartbeat, ...prev].slice(0, MAX_LOG));
    }
  }, [heartbeat]);

  const formatTime = (iso: string): string => {
    try {
      return new Date(iso).toLocaleTimeString();
    } catch {
      return iso;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Heartbeat Monitor</CardTitle>
        <CardDescription>
          Tests Rust → React event streaming via <code className="text-xs bg-muted px-1 rounded">useRustEventListener</code> (every 2s)
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm">
          <span
            className={`w-2.5 h-2.5 rounded-full ${heartbeat ? "bg-green-500 animate-pulse" : "bg-gray-300"}`}
          />
          <span className="text-muted-foreground">
            {heartbeat
              ? `Receiving — Beat #${heartbeat.count}`
              : "Waiting for heartbeat..."}
          </span>
        </div>

        {log.length > 0 && (
          <div className="bg-zinc-950 rounded-md p-3 max-h-[200px] overflow-y-auto font-mono text-xs">
            {log.map((entry, i) => (
              <div
                key={`${entry.count}-${i}`}
                className="flex gap-3 py-0.5"
                style={{ opacity: 1 - i * 0.08 }}
              >
                <span className="text-purple-400 shrink-0">{formatTime(entry.timestamp)}</span>
                <span className="text-cyan-400">{entry.message}</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
