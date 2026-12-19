import { ApplicationConfig, isDevMode } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { agentEffects, agentFeature } from './state/agent.feature';

/**
 * Standalone application providers: router, HttpClient (ready for a
 * future backend proxy), and the NgRx store + effects that drive
 * the agent chat. Devtools are enabled outside production so you
 * can watch every token and tool call land in state.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter([]),
    provideHttpClient(withFetch()),
    provideStore({ [agentFeature.name]: agentFeature.reducer }),
    provideEffects({ agentEffects }),
    provideStoreDevtools({
      maxAge: 25,
      logOnly: !isDevMode(),
      autoPause: true,
    }),
  ],
};
