import { useState } from "react";
import { useRustIPC } from "@deckyfx/dioxus-react-bridge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface GreetingResponse {
  greeting: string;
  name: string;
  language: string;
}

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "ja", label: "Japanese" },
];

export function GreetingTest() {
  const { fetch } = useRustIPC();
  const [name, setName] = useState("World");
  const [lang, setLang] = useState("en");
  const [result, setResult] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleGreet = async () => {
    if (!name.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const response = await fetch<GreetingResponse>(
        `ipc://greeting/${encodeURIComponent(name.trim())}?lang=${lang}`,
        { method: "POST" }
      );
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
        <CardTitle className="text-lg">Greeting</CardTitle>
        <CardDescription>Tests path parameters (<code className="text-xs bg-muted px-1 rounded">/greeting/:name</code>) and query strings (<code className="text-xs bg-muted px-1 rounded">?lang=</code>)</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter a name"
            onKeyDown={(e) => e.key === "Enter" && handleGreet()}
            className="flex-1"
          />
          <Select value={lang} onValueChange={setLang}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((l) => (
                <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={handleGreet} disabled={loading}>
            {loading ? "..." : "Greet"}
          </Button>
        </div>
        {result && (
          <Textarea readOnly value={result} className="min-h-[100px] font-mono text-xs" />
        )}
      </CardContent>
    </Card>
  );
}
