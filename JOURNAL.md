Bootstrap new Dioxus App
 dx new dioxus-react-example
✔ 🤷   Which sub-template should be expanded? · Bare-Bones
✔ 🤷   Do you want to use Dioxus Fullstack? · false
✔ 🤷   Do you want to use Dioxus Router? · false
✔ 🤷   Do you want to use Tailwind CSS? · false
✔ 🤷   Do you want to include prompts for LLMs? · false
✔ 🤷   Which platform do you want DX to serve by default? · Web
[ 1/16]   Done: .gitignore
[ 2/16]   Done: AGENTS.md
[ 3/16]   Done: Cargo.toml     
[ 4/16]   Done: Dioxus.toml 
[ 5/16]   Done: README.md
[ 6/16]   Skipped: assets/favicon.ico
[ 7/16]   Done: assets/header.svg
[ 8/16]   Done: assets/main.css
[ 9/16]   Done: assets/tailwind.css
[10/16]   Done: assets
[11/16]   Done: clippy.toml
[12/16]   Ignored: conditional-files.rhai
[13/16]   Ignored: init.rhai
[14/16]   Done: src/main.rs
[15/16]   Done: src
[16/16]   Done: tailwind.css
23.291s  INFO Generated project at /home/decky/Documents/funs/rust/dioxus-react/dioxus-react-example

Try run the app
 cd dioxus-react-example
 dx serve

Bootstrap Bun React
 bun init react-app

✓ Select a project template: React
✓ Select a React template: Shadcn + TailwindCSS

 + CLAUDE.md
 + bunfig.toml
 + styles/globals.css
 + package.json
 + components.json
 + tsconfig.json
 + bun-env.d.ts
 + README.md
 + .gitignore
 + src/index.ts
 + src/App.tsx
 + src/index.html
 + src/index.css
 + src/components/ui/card.tsx
 + src/components/ui/label.tsx
 + src/components/ui/button.tsx
 + src/components/ui/select.tsx
 + src/components/ui/input.tsx
 + src/components/ui/textarea.tsx
 + src/APITester.tsx
 + src/lib/utils.ts
 + src/react.svg
 + src/frontend.tsx
 + src/logo.svg
 + build.ts

bun install v1.3.11 (af24e281)

+ @types/bun@1.3.11
+ @types/react@19.2.14
+ @types/react-dom@19.2.3
+ tailwindcss@4.2.2
+ tw-animate-css@1.4.0
+ @radix-ui/react-label@2.1.8
+ @radix-ui/react-select@2.2.6
+ @radix-ui/react-slot@1.2.4
+ bun-plugin-tailwind@0.1.2
+ class-variance-authority@0.7.1
+ clsx@2.1.1
+ lucide-react@0.545.0 (v0.577.0 available)
+ react@19.2.4
+ react-dom@19.2.4
+ tailwind-merge@3.5.0

64 packages installed [13.77s]

✨ New project configured!

Development - full-stack dev server with hot reload

    bun dev

Static Site - build optimized assets to disk (no backend)

    bun run build

Production - serve a full-stack production build

    bun start

Happy bunning! 🐇


Install @deckyfx/dioxus-react-bridge
 cd react-app
 bun add @deckyfx/dioxus-react-bridge

import { IPCReady, RustIPCProvider, useRustIPC, useRustEventListener } from "@deckyfx/dioxus-react-bridge";
import "@deckyfx/dioxus-react-bridge/global"; // for window.dioxusBridge types