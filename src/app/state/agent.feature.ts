import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import {
  Store,
  createActionGroup,
  createFeature,
  createReducer,
  emptyProps,
  on,
  props,
} from '@ngrx/store';
import { catchError, map, of, switchMap, withLatestFrom } from 'rxjs';
import { ChatMessage, newId } from '../core/agent/agent.models';
import { AgentService } from '../core/agent/agent.service';

/**
 * NgRx state for the agent chat.
 *
 * One feature file keeps actions, reducer, and selectors together
 * (createFeature generates the selectors). The effect is the only
 * place that talks to AgentService: it turns the RxJS event stream
 * into store actions, so components stay dumb and testable.
 */

export type AgentStatus = 'idle' | 'thinking' | 'streaming' | 'error';

export interface AgentState {
  messages: ChatMessage[];
  /** Assistant text streamed so far for the in-flight reply. */
  streamingText: string;
  status: AgentStatus;
  /** Human-readable tool activity, newest last. */
  toolLog: string[];
  error: string | null;
}

const welcome: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hi! I am an Angular AI agent starter. Ask me anything, or try ' +
    '"calc: 12 * (3 + 4)" to see a tool call stream through NgRx.',
  createdAt: 0,
};

export const initialState: AgentState = {
  messages: [welcome],
  streamingText: '',
  status: 'idle',
  toolLog: [],
  error: null,
};

export const AgentActions = createActionGroup({
  source: 'Agent',
  events: {
    'Send Message': props<{ prompt: string }>(),
    'Token Received': props<{ text: string }>(),
    'Tool Called': props<{ name: string; args: string }>(),
    'Tool Finished': props<{ name: string; result: string }>(),
    'Stream Completed': props<{ message: ChatMessage }>(),
    'Stream Failed': props<{ error: string }>(),
    'Clear Conversation': emptyProps(),
  },
});

export const agentFeature = createFeature({
  name: 'agent',
  reducer: createReducer(
    initialState,
    on(AgentActions.sendMessage, (state, { prompt }) => ({
      ...state,
      messages: [
        ...state.messages,
        { id: newId(), role: 'user' as const, content: prompt, createdAt: Date.now() },
      ],
      streamingText: '',
      status: 'thinking' as const,
      error: null,
    })),
    on(AgentActions.tokenReceived, (state, { text }) => ({
      ...state,
      streamingText: state.streamingText + text,
      status: 'streaming' as const,
    })),
    on(AgentActions.toolCalled, (state, { name, args }) => ({
      ...state,
      toolLog: [...state.toolLog, 'Calling tool ' + name + '(' + args + ')'],
    })),
    on(AgentActions.toolFinished, (state, { name, result }) => ({
      ...state,
      toolLog: [...state.toolLog, name + ' returned: ' + result],
    })),
    on(AgentActions.streamCompleted, (state, { message }) => ({
      ...state,
      messages: [...state.messages, message],
      streamingText: '',
      status: 'idle' as const,
    })),
    on(AgentActions.streamFailed, (state, { error }) => ({
      ...state,
      streamingText: '',
      status: 'error' as const,
      error,
    })),
    on(AgentActions.clearConversation, () => initialState),
  ),
});

/**
 * Bridges the agent event stream into the store. switchMap cancels
 * an in-flight reply when the user sends a new prompt, which also
 * tears down the underlying Observable in AgentService.
 */
export const agentEffects = createEffect(
  (
    actions$ = inject(Actions),
    agent = inject(AgentService),
    store = inject(Store),
  ) =>
    actions$.pipe(
      ofType(AgentActions.sendMessage),
      withLatestFrom(store.select(agentFeature.selectMessages)),
      switchMap(([{ prompt }, messages]) =>
        agent.stream(prompt, messages.slice(0, -1)).pipe(
          map((event) => {
            switch (event.type) {
              case 'token':
                return AgentActions.tokenReceived({ text: event.text });
              case 'tool-call':
                return AgentActions.toolCalled({
                  name: event.call.name,
                  args: JSON.stringify(event.call.args),
                });
              case 'tool-result':
                return AgentActions.toolFinished({
                  name: event.name,
                  result: event.result,
                });
              case 'done':
                return AgentActions.streamCompleted({ message: event.message });
              case 'error':
                return AgentActions.streamFailed({ error: event.error });
            }
          }),
          catchError((err: unknown) =>
            of(
              AgentActions.streamFailed({
                error: err instanceof Error ? err.message : 'Unknown agent error.',
              }),
            ),
          ),
        ),
      ),
    ),
  { functional: true },
);
