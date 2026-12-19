import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { ChatMessage } from './core/agent/agent.models';
import { AgentActions, agentFeature } from './state/agent.feature';

/**
 * Demo chat UI. The component only dispatches actions and selects
 * state; all agent logic lives in AgentService + the NgRx effect.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  private readonly store = inject(Store);

  readonly messages$ = this.store.select(agentFeature.selectMessages);
  readonly streamingText$ = this.store.select(agentFeature.selectStreamingText);
  readonly status$ = this.store.select(agentFeature.selectStatus);
  readonly toolLog$ = this.store.select(agentFeature.selectToolLog);
  readonly error$ = this.store.select(agentFeature.selectError);

  draft = '';

  readonly suggestions = [
    'calc: 12 * (3 + 4)',
    'What time is it?',
    'count words: hello brave new world',
    'Explain your architecture',
  ];

  send(prompt: string = this.draft): void {
    const text = prompt.trim();
    if (!text) return;
    this.store.dispatch(AgentActions.sendMessage({ prompt: text }));
    this.draft = '';
  }

  clear(): void {
    this.store.dispatch(AgentActions.clearConversation());
  }

  trackById(_index: number, message: ChatMessage): string {
    return message.id;
  }
}
