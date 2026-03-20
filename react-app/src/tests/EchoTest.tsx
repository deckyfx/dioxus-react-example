import { useState } from "react";
import { useRustIPC } from "@deckyfx/dioxus-react-bridge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

interface EchoResponse {
  echo: string;
  length: number;
  reversed: string;
  uppercase: string;
  word_count: number;
}

export function EchoTest() {
  const { fetch } = useRustIPC();
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleEcho = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const response = await fetch<EchoResponse>("ipc://echo", {
        method: "POST",
        body: { message: message.trim() },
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
        <CardTitle className="text-lg">Echo</CardTitle>
        <CardDescription>Tests JSON body processing — sends a message, gets back transformations</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message to echo"
            onKeyDown={(e) => e.key === "Enter" && handleEcho()}
            className="flex-1"
          />
          <Button onClick={handleEcho} disabled={loading} variant="destructive">
            {loading ? "..." : "Echo"}
          </Button>
        </div>
        {result && (
          <Textarea readOnly value={result} className="min-h-[140px] font-mono text-xs" />
        )}
      </CardContent>
    </Card>
  );
}
