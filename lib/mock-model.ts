// A deterministic LanguageModelV4 used by the behavioural tests (BYOK sentinel
// provider "mock"). It drives the real tool loop: searchListings, then
// getCompany for the brokerage with the most hits, then a cited answer.
import type { LanguageModel } from 'ai';
import { composeAnswer, parseQuestion, topCompanyId } from './fallback';
import { searchListings } from './tools';

type Msg = { role: string; content: unknown };
type Part = { type: string; text?: string; toolName?: string; output?: { type: string; value: unknown } };

const usage = {
  inputTokens: { total: 0, noCache: 0, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 0, text: 0, reasoning: 0 },
};

function textOf(prompt: Msg[]) {
  return prompt.filter((m) => m.role === 'user').flatMap((m) => (m.content as Part[]).map((p) => p.text ?? '')).join(' ');
}

export function createMockModel(): LanguageModel {
  let n = 0;
  const model = {
    specificationVersion: 'v4' as const,
    provider: 'mock',
    modelId: 'mock',
    supportedUrls: {},
    async doGenerate(options: { prompt: Msg[]; tools?: unknown[] }) {
      const prompt = options.prompt;
      const question = textOf(prompt);
      const toolParts = prompt.filter((m) => m.role === 'tool').flatMap((m) => m.content as Part[]);
      const base = { finishReason: { unified: 'tool-calls' as const, raw: 'tool_use' }, usage, warnings: [] };

      if (!options.tools || options.tools.length === 0) {
        // Plain generation (listing descriptions): echo the facts in the prompt.
        const facts = question.match(/Listing: (.*)/)?.[1] ?? question.slice(0, 200);
        return { ...base, finishReason: { unified: 'stop' as const, raw: 'stop' },
          content: [{ type: 'text' as const, text: `Mock copy: a standout home — ${facts}. Book your showing today.` }] };
      }
      const args = parseQuestion(question);
      if (toolParts.length === 0) {
        return { ...base, content: [{ type: 'tool-call' as const, toolCallId: `call_${++n}`, toolName: 'searchListings', input: JSON.stringify(args) }] };
      }
      const hits = searchListings(args);
      const top = topCompanyId(hits);
      if (toolParts.length === 1 && top) {
        return { ...base, content: [{ type: 'tool-call' as const, toolCallId: `call_${++n}`, toolName: 'getCompany', input: JSON.stringify({ id: top }) }] };
      }
      return { ...base, finishReason: { unified: 'stop' as const, raw: 'stop' },
        content: [{ type: 'text' as const, text: composeAnswer(args, hits) }] };
    },
    async doStream(): Promise<never> { throw new Error('mock model does not stream'); },
  };
  return model as unknown as LanguageModel;
}
