# Angular AI Agent Starter 🤖

![Angular 18](https://img.shields.io/badge/Angular-18-red) ![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue) ![RxJS](https://img.shields.io/badge/RxJS-7.8-purple) ![NgRx](https://img.shields.io/badge/NgRx-18-black) ![License](https://img.shields.io/badge/License-MIT-green)

> **Flagship Angular + TypeScript starter for LLM agents** — RxJS streaming, NgRx state, tool calling, and a clean, testable agent architecture. Runs fully offline with a mock model; swap in a real provider behind your backend when you are ready.

## Why this starter?

Most "chat with an LLM" demos collapse into one giant component with a `fetch` call. This starter shows the architecture you actually want in production:

- 🧩 **Typed agent contracts** — `ChatMessage`, `ToolCall`, `AgentEvent`, `AgentTool` (`agent.models.ts`)
- 🌊 **RxJS streaming** — tokens, tool calls, and completion as one `Observable<AgentEvent>`, with free cancellation
- 🗄️ **NgRx state** — actions, reducer, selectors, and a functional effect bridging the stream into the store
- 🛠️ **Tool calling** — a registry of small, pure, testable tools (calculator, clock, word count) with a safe arithmetic parser (no `eval`)
- 💬 **Polished demo UI** — standalone component, streaming cursor, suggestion chips, tool-activity panel
- ✅ **Unit tests** — tool planning, safe math, token streaming, and the tool-call event sequence
- 🔐 **Secure by design** — no API key in the browser; `.env.example` documents the backend-proxy pattern

## Demo

Try these prompts in the running demo:

| Prompt | What happens |
|---|---|
| `calc: 12 * (3 + 4)` | Agent calls the **calculator** tool and streams the result |
| `What time is it?` | Agent calls the **clock** tool |
| `count words: hello brave new world` | Agent calls the **word_count** tool |
| `Explain your architecture` | Mock LLM streams a conversational reply |

### Screenshots

> 📸 **Screenshot placeholders** — see [`docs/screenshots/`](docs/screenshots/README.md) for the capture guide.

| Home | Streaming reply | Tool call |
|---|---|---|
| `docs/screenshots/demo-home.png` | `docs/screenshots/demo-streaming.png` | `docs/screenshots/demo-tool-call.png` |
| _Coming soon_ | _Coming soon_ | _Coming soon_ |

## Architecture

```mermaid
flowchart TD
    U[User] --> C[AppComponent - standalone UI]
    C -->|dispatch Send Message| S[NgRx Store]
    S --> E[agentEffects]
    E --> A[AgentService - RxJS stream]
    A --> P{Tool needed?}
    P -->|yes| T[Tool registry: calculator / clock / word_count]
    T --> A
    A -->|AgentEvent: token, tool-call, tool-result, done| E
    E -->|actions| S
    S -->|selectors| C
```

The component only dispatches actions and selects state. The effect is the single bridge between the agent's event stream and the store, so every token and tool call is visible in Redux DevTools and reproducible in tests. Full details in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular 18 (standalone components) |
| Language | TypeScript 5.5 (strict) |
| Streaming | RxJS 7.8 |
| State | NgRx 18 (store, effects, devtools) |
| Testing | Jasmine + Karma |
| Tooling | Angular CLI, strict `tsconfig` |

## Getting Started

### Prerequisites

- **Node.js 18+** and npm

### Run the demo

```bash
git clone https://github.com/xagranda99/angular-ai-agent-starter.git
cd angular-ai-agent-starter
npm install
npm start
```

Open <http://localhost:4200>. No API key needed — the mock model runs offline.

### Test & build

```bash
npm test        # unit tests (Karma + Jasmine)
npm run build   # production build to dist/
```

## Project Structure

```text
angular-ai-agent-starter/
├── docs/
│   ├── ARCHITECTURE.md          # request flow, go-live guide, security notes
│   └── screenshots/             # screenshot placeholders + capture guide
├── src/
│   ├── main.ts                  # standalone bootstrap
│   ├── styles.css               # global styles & design tokens
│   └── app/
│       ├── app.config.ts        # router, HttpClient, NgRx providers
│       ├── app.component.*      # demo chat UI (ts/html/css)
│       ├── core/agent/
│       │   ├── agent.models.ts  # typed contracts & events
│       │   ├── agent.tools.ts   # tool registry + safe calculator
│       │   ├── agent.service.ts # RxJS streaming agent runtime
│       │   └── agent.service.spec.ts
│       └── state/
│           └── agent.feature.ts # NgRx actions/reducer/selectors/effect
├── .env.example                 # provider config template (no secrets)
├── angular.json
├── package.json
└── tsconfig*.json
```

## Going Live With a Real LLM

1. Add a backend endpoint (e.g. `POST /api/agent/stream`) that holds the provider key **server-side** and streams Server-Sent Events.
2. In `AgentService.stream`, replace the mock composition with a fetch to that endpoint and map each chunk to an `AgentEvent`.
3. Send the tool descriptions from `AGENT_TOOLS` to the model so it can plan tool calls itself.
4. Validate tool arguments on the server and confirm before any destructive tool runs.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full guide. **Never** call an LLM provider directly from the browser with a secret key.

## Roadmap

- [ ] Real screenshots and a demo GIF
- [ ] SSE backend example (Node) with a provider adapter
- [ ] Conversation persistence and multi-thread support
- [ ] Streaming markdown rendering with syntax highlighting
- [ ] RAG tool example (embeddings + vector search)
- [ ] E2E tests with Playwright

## Author

**Xavier Granda Paz** — [@xagranda99](https://github.com/xagranda99) · Angular / TypeScript developer building AI-powered web and mobile apps.

## License

MIT — see [LICENSE](LICENSE).
