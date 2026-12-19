import { AgentEvent } from './agent.models';
import { AgentService } from './agent.service';
import { evaluateExpression, planToolCall } from './agent.tools';

describe('agent tools', () => {
  it('evaluates arithmetic with operator precedence', () => {
    expect(evaluateExpression('12 * (3 + 4)')).toBe(84);
    expect(evaluateExpression('2 + 3 * 4')).toBe(14);
    expect(evaluateExpression('-5 + 2')).toBe(-3);
  });

  it('rejects unsupported expressions instead of using eval', () => {
    expect(() => evaluateExpression('alert(1)')).toThrow();
  });

  it('plans a calculator tool call from a prompt', () => {
    expect(planToolCall('calc: 12 * (3 + 4)')).toEqual({
      name: 'calculator',
      args: { expression: '12 * (3 + 4)' },
    });
  });

  it('plans clock and word-count tool calls', () => {
    expect(planToolCall('What time is it?')?.name).toBe('clock');
    expect(planToolCall('count words: hello brave world')?.name).toBe('word_count');
    expect(planToolCall('Tell me a story')).toBeNull();
  });
});

describe('AgentService', () => {
  it('streams tokens and finishes with a done message', (done) => {
    const service = new AgentService();
    const events: AgentEvent[] = [];

    service.stream('Hello agent').subscribe({
      next: (event) => events.push(event),
      complete: () => {
        expect(events.some((e) => e.type === 'token')).toBeTrue();
        const last = events[events.length - 1];
        expect(last.type).toBe('done');
        if (last.type === 'done') {
          expect(last.message.role).toBe('assistant');
          expect(last.message.content).toContain('Hello agent');
        }
        done();
      },
    });
  });

  it('emits tool-call and tool-result events around the answer', (done) => {
    const service = new AgentService();
    const types: string[] = [];

    service.stream('calc: 6 * 7').subscribe({
      next: (event) => types.push(event.type),
      complete: () => {
        expect(types[0]).toBe('tool-call');
        expect(types[1]).toBe('tool-result');
        expect(types[types.length - 1]).toBe('done');
        done();
      },
    });
  });
});
