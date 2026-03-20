import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PingTest } from "./tests/PingTest";
import { GreetingTest } from "./tests/GreetingTest";
import { EchoTest } from "./tests/EchoTest";
import { CounterTest } from "./tests/CounterTest";
import { HeartbeatMonitor } from "./tests/HeartbeatMonitor";
import "./index.css";

import logo from "./logo.svg";
import reactLogo from "./react.svg";

export function App() {
  return (
    <div className="container mx-auto p-8 relative z-10 max-w-3xl">
      <div className="flex justify-center items-center gap-8 mb-8">
        <img
          src={logo}
          alt="Bun Logo"
          className="h-24 p-4 transition-all duration-300 hover:drop-shadow-[0_0_2em_#646cffaa] scale-120"
        />
        <img
          src={reactLogo}
          alt="React Logo"
          className="h-24 p-4 transition-all duration-300 hover:drop-shadow-[0_0_2em_#61dafbaa] [animation:spin_20s_linear_infinite]"
        />
      </div>

      <Card className="mb-6">
        <CardHeader className="gap-2 text-center">
          <CardTitle className="text-2xl font-bold">Dioxus + React IPC Bridge</CardTitle>
          <CardDescription>
            Testing all IPC features: request/response, path params, events, streaming
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="flex flex-col gap-4">
        <PingTest />
        <GreetingTest />
        <EchoTest />
        <CounterTest />
        <HeartbeatMonitor />
      </div>
    </div>
  );
}

export default App;
