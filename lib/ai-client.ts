'use client';
// Decides which path an AI request takes, in order of preference:
//   1. BYOK  — visitor's own key, browser -> provider, fast.
//   2. shared — author's shared endpoint via our server route, slow, queued.
//   3. fallback — seeded deterministic answer, marked "demo fallback".
import { generateText, isStepCount, tool } from 'ai';
import { getListing } from './data';
import { cannedAgent, cannedDescription } from './fallback';
import { getModel } from './llm';
import { loadByok, BYOK_HINT } from './byok';
import {
  AGENT_SYSTEM, TOOL_DESCRIPTIONS, getCompany, getCompanyArgs, getContact, getContactArgs,
  resultCount, searchListings, searchListingsArgs,
} from './tools';
import type { AgentResult, AiMode, TraceStep } from './types';

/** "capped at 4 tool steps" — plus one final step for the written answer. */
const MAX_TOOL_STEPS = 4;

const agentTools = {
  searchListings: tool({ description: TOOL_DESCRIPTIONS.searchListings, inputSchema: searchListingsArgs, execute: async (a) => searchListings(a) }),
  getContact: tool({ description: TOOL_DESCRIPTIONS.getContact, inputSchema: getContactArgs, execute: async (a) => getContact(a) }),
  getCompany: tool({ description: TOOL_DESCRIPTIONS.getCompany, inputSchema: getCompanyArgs, execute: async (a) => getCompany(a) }),
};

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 200);

export function willUseByok() { return loadByok() !== null; }

export async function askAgent(question: string): Promise<AgentResult> {
  const byok = loadByok();
  if (byok) {
    try {
      const res = await generateText({
        model: getModel(byok),
        system: AGENT_SYSTEM,
        prompt: question,
        tools: agentTools,
        stopWhen: isStepCount(MAX_TOOL_STEPS + 1),
      });
      const trace: TraceStep[] = [];
      for (const step of res.steps) {
        for (const call of step.toolCalls) {
          const out = step.toolResults.find((r) => r.toolCallId === call.toolCallId);
          trace.push({ tool: call.toolName, args: call.input, count: resultCount(out?.output) });
        }
      }
      const answer = res.text.trim() || 'The agent used all of its tool steps without writing a final answer — try a narrower question.';
      return { answer, trace, mode: 'byok' };
    } catch (e) {
      return cannedAgent(question, `Your ${byok.provider} call failed (${errMsg(e)}). Showing the seeded answer instead.`);
    }
  }
  try {
    const r = await fetch('/api/agent', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question }) });
    const data = (await r.json()) as Partial<AgentResult> & { unavailable?: boolean; error?: string };
    if (r.ok && data.answer && data.trace) return { answer: data.answer, trace: data.trace, mode: 'shared' };
    if (data.unavailable) return cannedAgent(question, BYOK_HINT);
    return cannedAgent(question, `${data.error ?? 'The shared AI endpoint did not answer.'} ${BYOK_HINT}`);
  } catch (e) {
    return cannedAgent(question, `The shared AI endpoint could not be reached (${errMsg(e)}). ${BYOK_HINT}`);
  }
}

export interface DescriptionResult { text: string; mode: AiMode; note?: string }

export function descriptionPrompt(id: string) {
  const l = getListing(id)!;
  return `Write a 70-110 word MLS-style marketing description for this Texas home. Warm, specific, no exaggeration, no emojis, no headings. End with a call to schedule a showing.\nListing: ${l.address}, ${l.city} TX — ${l.beds} bed, ${l.baths} bath, ${l.sqft} sqft, $${l.price.toLocaleString('en-US')}, status ${l.status}`;
}

export async function describeListing(id: string): Promise<DescriptionResult> {
  const l = getListing(id);
  if (!l) return { text: 'Unknown listing.', mode: 'fallback' };
  const byok = loadByok();
  if (byok) {
    try {
      const res = await generateText({ model: getModel(byok), prompt: descriptionPrompt(id) });
      return { text: res.text.trim(), mode: 'byok' };
    } catch (e) {
      return { text: cannedDescription(l), mode: 'fallback', note: `Your ${byok.provider} call failed (${errMsg(e)}).` };
    }
  }
  try {
    const r = await fetch('/api/describe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ listingId: id }) });
    const data = (await r.json()) as { text?: string; unavailable?: boolean; error?: string };
    if (r.ok && data.text) return { text: data.text, mode: 'shared' };
    if (data.unavailable) return { text: cannedDescription(l), mode: 'fallback', note: BYOK_HINT };
    return { text: cannedDescription(l), mode: 'fallback', note: `${data.error ?? 'The shared AI endpoint did not answer.'} ${BYOK_HINT}` };
  } catch (e) {
    return { text: cannedDescription(l), mode: 'fallback', note: `The shared AI endpoint could not be reached (${errMsg(e)}). ${BYOK_HINT}` };
  }
}
