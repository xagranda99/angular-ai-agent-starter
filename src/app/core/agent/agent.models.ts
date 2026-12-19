/**
 * Core contracts for the agent runtime. The UI and the NgRx store
 * only depend on these types, never on a specific LLM provider.
 * Swap the mock model in AgentService for a real provider (behind
 * your own backend) without touching the UI.
 */

export type Role = 'system' | 'user' | 'assistant' | 'tool';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  /** Set when the message is the result of a tool call. */
  toolName?: string;
}

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
}

/** Everything the agent can emit while it works, as a stream. */
export type AgentEvent =
  | { type: 'token'; text: string }
  | { type: 'tool-call'; call: ToolCall }
  | { type: 'tool-result'; name: string; result: string }
  | { type: 'done'; message: ChatMessage }
  | { type: 'error'; error: string };

/** A capability the agent may invoke. Keep tools small and pure. */
export interface AgentTool {
  name: string;
  description: string;
  /** JSON-schema-like description of the arguments, for the model. */
  parameters: Record<string, string>;
  execute: (args: Record<string, unknown>) => Promise<string> | string;
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
