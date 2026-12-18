import 'server-only';
// Visitor-written lead tags + notes. They live in the visitor's own cookie
// (docs: .claude/adr/0001) — never in server memory, because serverless
// instances share none.
import { cookies } from 'next/headers';
import { z } from 'zod';

export const LEADS_COOKIE = 'pd_leads';
export const TAGS = ['hot', 'warm', 'cold'] as const;
export type LeadTag = (typeof TAGS)[number];
export const NOTE_MAX = 280;
const MAX_ENTRIES = 12; // 12 * ~300 bytes stays under the 4 KB cookie limit

const leadSchema = z.object({ tag: z.enum(TAGS), note: z.string().max(NOTE_MAX) });
const leadsSchema = z.record(z.string().regex(/^c\d{1,3}$/), leadSchema);
export type LeadMeta = z.infer<typeof leadsSchema>;

/** Safe in any server component or action. Never throws on a bad cookie. */
export async function readLeads(): Promise<LeadMeta> {
  const raw = (await cookies()).get(LEADS_COOKIE)?.value;
  if (!raw) return {};
  try {
    const parsed = leadsSchema.safeParse(JSON.parse(decodeURIComponent(raw)));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

/** ONLY callable from a server action or route handler. */
export async function writeLeads(next: LeadMeta): Promise<void> {
  const entries = Object.entries(next).slice(-MAX_ENTRIES);
  (await cookies()).set(LEADS_COOKIE, encodeURIComponent(JSON.stringify(Object.fromEntries(entries))), {
    path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30,
  });
}
