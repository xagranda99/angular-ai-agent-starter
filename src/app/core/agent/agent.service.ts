import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AgentEvent, ChatMessage, newId } from './agent.models';
import { findTool, planToolCall } from './agent.tools';

/**
 * Agent runtime: prompt in, stream of AgentEvents out.
 *
 * This demo ships a deterministic mock model so the starter runs
 * offline with no API key. To go live, replace composeAnswer with
 * a call to your own backend, e.g. POST /api/agent/stream
 * returning Server-Sent Events, and map each chunk to AgentEvent.
 * Never call an LLM provider directly from the browser with a
 * secret key.
 */
@Injectable({ providedIn: 'root' })
export class AgentService {
  /** Milliseconds between streamed tokens in the demo. */
  private readonly tokenDelayMs = 24;

  stream(prompt: string, history: ChatMessage[] = []): Observable<AgentEvent> {
    return new Observable<AgentEvent>((subscriber) => {
      let cancelled = false;

      const run = async (): Promise<void> => {
        try {
          const call = planToolCall(prompt);
          let toolResult: string | null = null;

          if (call) {
            subscriber.next({ type: 'tool-call', call });
            const tool = findTool(call.name);
            if (!tool) throw new Error('Unknown tool: ' + call.name);
            toolResult = await tool.execute(call.args);
            if (cancelled) return;
            subscriber.next({ type: 'tool-result', name: call.name, result: toolResult });
          }

          const answer = this.composeAnswer(prompt, history, toolResult, call?.name);
          for (const token of answer.split(/(\s+)/)) {
            if (cancelled) return;
            if (token) subscriber.next({ type: 'token', text: token });
            await this.sleep(this.tokenDelayMs);
          }

          subscriber.next({
            type: 'done',
            message: {
              id: newId(),
              role: 'assistant',
              content: answer,
              createdAt: Date.now(),
              toolName: call?.name,
            },
          });
          subscriber.complete();
        } catch (err) {
          subscriber.next({
            type: 'error',
            error: err instanceof Error ? err.message : 'Agent failed unexpectedly.',
          });
          subscriber.complete();
        }
      };

      void run();
      return () => {
        cancelled = true;
      };
    });
  }

  private composeAnswer(
    prompt: string,
    history: ChatMessage[],
    toolResult: string | null,
    toolName?: string,
  ): string {
    if (toolResult !== null && toolName === 'calculator') {
      return 'The result is ' + toolResult + '.';
    }
    if (toolResult !== null && toolName === 'clock') {
      return 'Right now it is ' + toolResult + '.';
    }
    if (toolResult !== null && toolName === 'word_count') {
      return 'That text has ' + toolResult + ' word(s).';
    }
    const turns = history.filter((m) => m.role === 'user').length;
    return (
      'I am a mock LLM agent running fully offline in Angular. ' +
      'You asked: "' + prompt.trim() + '". ' +
      'This is turn ' + (turns + 1) + ' of our conversation. ' +
      'Try "calc: 12 * (3 + 4)", "what time is it?", or ' +
      '"count words: hello brave new world" to watch me call a tool, ' +
      'then swap this mock for a real model behind your backend.'
    );
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
