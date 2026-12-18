// POST /api/agent — the agent on the author's shared key (no-key visitors).
// The shared endpoint has no native tool calling, so the loop is explicit:
// 1) the model plans typed tool calls as JSON, 2) we validate them with Zod
// and run them here, 3) the model writes the answer from the tool results.
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { companies, contacts } from '@/lib/data';
import { parseQuestion } from '@/lib/fallback';
import { askShared, sharedConfigured, SHARED_BUDGET_MS } from '@/lib/shared-llm';
import { AGENT_SYSTEM, TOOL_DESCRIPTIONS, TOOL_NAMES, listingDigest, resultCount, runTool, type ToolName } from '@/lib/tools';
import type { TraceStep } from '@/lib/types';

export const runtime = 'nodejs';
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

const MAX_TOOL_STEPS = 4;
const planSchema = z.object({
  calls: z.array(z.object({ tool: z.enum(TOOL_NAMES), args: z.record(z.string(), z.unknown()).default({}) })).max(MAX_TOOL_STEPS),
});

function extractJson(text: string): unknown {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { question?: unknown };
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, 500) : '';
  if (!question) return NextResponse.json({ error: 'Ask a question first.' }, { status: 400 });
  if (!sharedConfigured()) return NextResponse.json({ unavailable: true });

  const deadline = Date.now() + SHARED_BUDGET_MS;
  const directory = companies.map((co) => `${co.id}=${co.name} (${co.city}): ${contacts.filter((c) => c.companyId === co.id).map((c) => `${c.id}=${c.name}`).join(', ')}`).join('\n');
  const planPrompt = `${AGENT_SYSTEM}
Plan the tool calls needed to answer the question. Tools:
${TOOL_NAMES.map((t) => `- ${t}: ${TOOL_DESCRIPTIONS[t]}`).join('\n')}
Brokerages and agents:
${directory}
Question: ${question}
Reply with ONLY JSON, no prose: {"calls":[{"tool":"searchListings","args":{"city":"Dallas","minBeds":3,"maxPrice":500000}}]} (1-${MAX_TOOL_STEPS} calls).`;

  const plan = await askShared(planPrompt, deadline);
  if (!plan.ok) return NextResponse.json({ error: plan.message }, { status: plan.kind === 'rate-limited' ? 429 : 502 });

  const parsed = planSchema.safeParse(extractJson(plan.text));
  const calls: { tool: ToolName; args: unknown }[] = parsed.success && parsed.data.calls.length
    ? parsed.data.calls
    : [{ tool: 'searchListings', args: parseQuestion(question) }];

  const trace: TraceStep[] = [];
  const results: string[] = [];
  for (const call of calls) {
    try {
      const out = runTool(call.tool, call.args);
      trace.push({ tool: call.tool, args: call.args, count: resultCount(out) });
      results.push(`${call.tool}(${JSON.stringify(call.args)}) ->\n` + (Array.isArray(out)
        ? (out.length ? out.map(listingDigest).join('\n') : '(no results)')
        : JSON.stringify(out)));
    } catch (e) {
      const msg = e instanceof Error ? e.message.slice(0, 120) : 'invalid arguments';
      trace.push({ tool: call.tool, args: call.args, count: 0, error: msg });
      results.push(`${call.tool} failed: invalid arguments`);
    }
  }

  const answerPrompt = `${AGENT_SYSTEM}
Question: ${question}
Tool results:
${results.join('\n\n').slice(0, 6000)}
Answer the question using only these results. Cite listing ids exactly (e.g. L-101).`;
  const answer = await askShared(answerPrompt, deadline);
  if (!answer.ok) return NextResponse.json({ error: answer.message, trace }, { status: answer.kind === 'rate-limited' ? 429 : 502 });

  return NextResponse.json({ answer: answer.text.trim(), trace });
}
