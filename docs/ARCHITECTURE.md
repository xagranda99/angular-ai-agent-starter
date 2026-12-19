# Architecture — Angular AI Agent Starter

This document explains how a prompt flows through the starter, where
to plug in a real LLM provider, and how to add tools safely.

## Request flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as AppComponent
    participant S as NgRx Store
    participant E as agentEffects
    participant A as AgentService
    participant T as Tool registry
    U->>C: Type prompt / click suggestion
    C->>S: dispatch Send Message
    S-->>E: action stream
    E->>A: stream(prompt, history)
    A->>T: plan + execute tool (optional)
    T-->>A: tool result
    A-->>E: AgentEvent stream (token / tool / done)
    E->>S: Token Received / Tool Called / Stream Completed
    S-->>C: selectors update the UI
```

## Layers

| Layer | Files | Responsibility |
|---|---|---|
| UI | src/app/app.component.* | Render state, dispatch actions. No agent logic. |
| State | src/app/state/agent.feature.ts | Actions, reducer, selectors, and the effect that bridges the event stream into the store. |
| Agent runtime | src/app/core/agent/agent.service.ts | Prompt in, Observable of AgentEvent out. Owns the tool loop and streaming. |
| Tools | src/app/core/agent/agent.tools.ts | Small, pure, testable capabilities the agent may call. |
| Contracts | src/app/core/agent/agent.models.ts | ChatMessage, ToolCall, AgentEvent, AgentTool. The UI/store depend only on these. |

## Why RxJS + NgRx?

- **Streaming is a stream.** Tokens, tool calls, and completion are
  events over time, which RxJS models directly. Cancellation is free:
  unsubscribing (or switchMap in the effect) stops the agent.
- **State is explicit.** Every token and tool call is an action, so
  the whole conversation is inspectable in Redux DevTools and
  reproducible in tests.
- **Components stay dumb.** They select state and dispatch intents,
  which keeps the demo easy to restyle or embed elsewhere.

## Going live with a real LLM

The demo model is a deterministic mock so the starter runs offline
with no API key. To use a real provider:

1. Add a small backend endpoint, e.g. POST /api/agent/stream, that
   holds the provider key server-side and streams Server-Sent Events.
2. In AgentService.stream, replace the mock composition with a fetch
   to that endpoint and map each SSE chunk to an AgentEvent
   (token, tool-call, tool-result, done, error).
3. Keep the tool registry as the single source of truth for tool
   names, descriptions, and parameter shapes, and send those
   descriptions to the model so it can plan tool calls.
4. Validate tool arguments on the server before executing anything
   with side effects, and require user confirmation for destructive
   tools.

Never call an LLM provider directly from the browser with a secret
key, and never commit a real key — see .env.example.

## Adding a tool

1. Implement an AgentTool in agent.tools.ts: name, description,
   parameters, and a pure execute function.
2. Register it in AGENT_TOOLS.
3. Add a unit test next to agent.service.spec.ts.
4. For the mock planner, add a rule in planToolCall; a real model
   will choose the tool from its description instead.

## Testing

```bash
npm test
```

The specs cover safe arithmetic evaluation (no eval), tool planning,
token streaming, and the tool-call event sequence.

## Security notes

- The calculator is a hand-written parser; user input is never eval'd.
- Tool results are rendered as text, not HTML.
- Secrets belong on a backend, never in this frontend or in git.
