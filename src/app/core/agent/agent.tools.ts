import { AgentTool, ToolCall } from './agent.models';

/**
 * Tool registry. Each tool is a small, testable function with a
 * name + description the model can reason about. Add your own
 * tools here (search, HTTP, database, ...) behind the same shape.
 */

/** Safe arithmetic evaluator: numbers, + - * / and parentheses. */
export function evaluateExpression(input: string): number {
  const tokens = input.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
  if (!tokens || tokens.join('').replace(/\s/g, '') !== input.replace(/\s/g, '')) {
    throw new Error('Unsupported expression: ' + input);
  }
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];

  function parseExpression(): number {
    let value = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const rhs = parseTerm();
      value = op === '+' ? value + rhs : value - rhs;
    }
    return value;
  }
  function parseTerm(): number {
    let value = parseFactor();
    while (peek() === '*' || peek() === '/') {
      const op = next();
      const rhs = parseFactor();
      value = op === '*' ? value * rhs : value / rhs;
    }
    return value;
  }
  function parseFactor(): number {
    const token = next();
    if (token === '(') {
      const value = parseExpression();
      if (next() !== ')') throw new Error('Missing closing parenthesis');
      return value;
    }
    if (token === '-') return -parseFactor();
    const value = Number(token);
    if (Number.isNaN(value)) throw new Error('Unexpected token: ' + token);
    return value;
  }

  const result = parseExpression();
  if (pos !== tokens.length) throw new Error('Trailing tokens in expression');
  return result;
}

export const calculatorTool: AgentTool = {
  name: 'calculator',
  description: 'Evaluate an arithmetic expression, e.g. "12 * (3 + 4)".',
  parameters: { expression: 'string' },
  execute: (args) => String(evaluateExpression(String(args['expression'] ?? ''))),
};

export const clockTool: AgentTool = {
  name: 'clock',
  description: 'Return the current local date and time.',
  parameters: {},
  execute: () => new Date().toLocaleString(),
};

export const wordCountTool: AgentTool = {
  name: 'word_count',
  description: 'Count the words in a piece of text.',
  parameters: { text: 'string' },
  execute: (args) => {
    const text = String(args['text'] ?? '').trim();
    return String(text ? text.split(/\s+/).length : 0);
  },
};

export const AGENT_TOOLS: AgentTool[] = [calculatorTool, clockTool, wordCountTool];

export function findTool(name: string): AgentTool | undefined {
  return AGENT_TOOLS.find((tool) => tool.name === name);
}

/**
 * Demo planner: decides whether a prompt needs a tool. A real LLM
 * makes this decision from the tool descriptions above; the
 * deterministic rules here keep the demo offline and testable.
 */
export function planToolCall(prompt: string): ToolCall | null {
  const text = prompt.trim();
  const calc = text.match(/^(?:calc(?:ulate)?[:\s]+)?([\d\s+\-*/().]+)$/i);
  if (calc && /[+\-*/]/.test(calc[1])) {
    return { name: 'calculator', args: { expression: calc[1].trim() } };
  }
  if (/\b(time|date|today|now)\b/i.test(text)) {
    return { name: 'clock', args: {} };
  }
  const count = text.match(/^count words[:\s]+(.+)$/i);
  if (count) {
    return { name: 'word_count', args: { text: count[1] } };
  }
  return null;
}
