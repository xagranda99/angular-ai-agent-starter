# Angular AI Agent Starter 🤖

![Angular 18](https://img.shields.io/badge/Angular-18-red) ![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue) ![RxJS](https://img.shields.io/badge/RxJS-7.8-purple) ![NgRx](https://img.shields.io/badge/NgRx-18-black) ![License](https://img.shields.io/badge/License-MIT-green) [![CI](https://github.com/xagranda99/angular-ai-agent-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/xagranda99/angular-ai-agent-starter/actions/workflows/ci.yml)

> **Flagship Angular + TypeScript starter for LLM agents** — RxJS streaming, NgRx state, tool calling, and a clean, testable agent architecture. Runs fully offline with a mock model; swap in a real provider behind your backend when you are ready.

**Live demo:** https://xagranda99.github.io/angular-ai-agent-starter/

## Why this starter?

Most "chat with an LLM" demos collapse into one giant component with `setTimeout` hacks, untyped `any` payloads, and no way to test the agent loop. This starter treats the agent as **infrastructure**: a typed tool registry, a pure reducer, effects that own the streaming side effects, and a provider interface you can fake in tests.

## Features

- **Streaming tokens** — RxJS `Observable<string>` from the model, rendered incrementally with `OnPush` change detection.
- **Tool calling** — typed `ToolDefinition` registry (`get_weather`, `calculate`, `search_docs`) with schema-validated arguments and visible tool cards.
- **NgRx state** — `messages`, `status`, `error`, and tool results in a single feature slice; effects drive the agent loop.
- **Stop / retry** — cancel an in-flight stream with `takeUntil`, retry the last turn after an error.
- **Markdown rendering** — safe, dependency-free subset (headings, lists, code blocks, bold/italic, links) with HTML escaping.
- **Offline mock model** — deterministic streaming replies and tool calls, no API key required.
- **Provider seam** — implement `LlmProvider` to call OpenAI / Anthropic / your own backend without touching UI or state.
- **Tests** — Jasmine specs for the reducer, tool registry, markdown renderer, and mock provider.

## Demo

**Live demo:** https://xagranda99.github.io/angular-ai-agent-starter/

Try these prompts in the live demo (or after `npm start`):

| Prompt | What it shows |
| --- | --- |
| `What is the weather in Quito?` | Tool call → tool card → streamed answer |
| `calculate 128 * 46 + 12` | Calculator tool with parsed arguments |
| `search docs for streaming` | Docs search tool |
| `Explain RxJS streaming` | Plain streamed reply, stop button |

## Architecture

```mermaid
flowchart TD
    UI[Chat UI<br/>OnPush components] -->|dispatch sendMessage| Store[NgRx Store]
    Store --> Effects[Agent Effects]
    Effects --> Provider[LlmProvider<br/>MockLlmProvider]
    Provider -->|token stream| Effects
    Effects -->|tool call| Tools[Tool Registry<br/>weather / calculator / docs]
    Tools -->|tool result| Effects
    Effects -->|tokenReceived / toolCompleted| Store
    Store -->|selectors| UI
```

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Angular 18 (standalone components) |
| Language | TypeScript 5.5 (strict) |
| State | NgRx 18 (store + effects + devtools) |
| Async | RxJS 7.8 |
| Tests | Jasmine + Karma |
| CI / CD | GitHub Actions (Node 20) + GitHub Pages |

## Quick start

Prerequisites: Node 20+ and npm.

```bash
git clone https://github.com/xagranda99/angular-ai-agent-starter.git
cd angular-ai-agent-starter
npm install
npm start
```

Open http://localhost:4200 — the mock model streams replies and calls tools locally, no API key needed.

### Test & build

```bash
npm test        # unit tests (Karma + Jasmine)
npm run test:ci # headless tests for CI (ChromeHeadlessNoSandbox)
npm run build   # production build to dist/
```

## Project structure

```text
.github/workflows/      CI (ci.yml) and GitHub Pages deploy (pages.yml)
docs/
  architecture.md       Design notes and extension points
  screenshots/          Capture guide
karma.conf.js           Karma config (ChromeHeadlessNoSandbox for CI)
src/app/
  core/
    agent/              Tool registry, tool definitions, agent types
    llm/                LlmProvider interface + MockLlmProvider
    markdown/           Safe markdown subset renderer
  features/chat/        Chat UI components (standalone, OnPush)
  store/                NgRx actions, reducer, effects, selectors
```

## How streaming works

1. The UI dispatches `sendMessage`; the reducer appends the user message and a pending assistant message.
2. An effect calls `LlmProvider.stream(...)` and maps each chunk to `tokenReceived`.
3. If the provider emits a tool call, the effect runs it through the registry, dispatches `toolCompleted`, then streams the final answer.
4. `stopStreaming` completes the effect stream via `takeUntil`; errors land in `state.error` with a retry action.

## Roadmap

- [ ] Real provider adapters (OpenAI / Anthropic) behind a backend proxy
- [ ] Conversation persistence (localStorage / IndexedDB)
- [ ] Token usage + cost tracking in state
- [ ] E2E tests with Playwright

## Author

Built by [Xavier Granda](https://github.com/xagranda99) — full-stack developer (Angular, TypeScript, Node.js, NestJS, Python/FastAPI).

## License

MIT — see [LICENSE](LICENSE).
