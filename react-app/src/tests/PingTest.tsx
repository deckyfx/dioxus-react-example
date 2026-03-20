import { useState } from "react";
import { useRustIPC } from "@deckyfx/dioxus-react-bridge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface PingResponse {
  message: string;
  server_timestamp: string;
  client_timestamp: string;
}

export function PingTest() {
  const { fetch } = useRustIPC();
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handlePing = async () => {
    setLoading(true);
    setResult("");
    try {
      const response = await fetch<PingResponse>("ipc://ping", {
        method: "POST",
        body: { timestamp: new Date().toISOString() },
      });
      setResult(JSON.stringify(response, null, 2));
    } catch (err) {
      setResult(`Error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Ping / Pong</CardTitle>
        <CardDescription>Tests basic IPC request/response round trip with POST body</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Button onClick={handlePing} disabled={loading} variant="default">
          {loading ? "Pinging..." : "Send Ping"}
        </Button>
        {result && (
          <Textarea readOnly value={result} className="min-h-[120px] font-mono text-xs" />
        )}
      </CardContent>
    </Card>
  );
}
