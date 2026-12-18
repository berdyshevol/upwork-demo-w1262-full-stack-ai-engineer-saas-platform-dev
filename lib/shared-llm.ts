import 'server-only';
// The author's shared fallback endpoint: an async job queue. No token, no
// key — the endpoint adds its own credential. Read ONLY from route handlers.

export type SharedResult =
  | { ok: true; text: string }
  | { ok: false; kind: 'off' | 'rate-limited' | 'timeout' | 'error'; message: string };

const POLL_MS = 2_000;

export function sharedConfigured() { return Boolean(process.env.DEMO_LLM_URL); }

export async function askShared(prompt: string, deadline: number): Promise<SharedResult> {
  const base = process.env.DEMO_LLM_URL;
  if (!base) return { ok: false, kind: 'off', message: 'Shared AI fallback is not configured.' };
  try {
    const created = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, profile: 'simple' }),
    });
    if (created.status === 429) return { ok: false, kind: 'rate-limited', message: 'The shared AI key is busy (rate-limited). Wait a minute and try again.' };
    if (!created.ok) return { ok: false, kind: 'error', message: `The shared AI endpoint answered ${created.status}.` };
    const { id } = (await created.json()) as { id?: number | string };
    if (id == null) return { ok: false, kind: 'error', message: 'The shared AI endpoint returned no job id.' };

    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      const res = await fetch(`${base}/${id}`, { cache: 'no-store' });
      if (res.status === 429) continue;
      if (!res.ok) return { ok: false, kind: 'error', message: `Polling the shared AI job failed (${res.status}).` };
      const job = (await res.json()) as { status: string; response?: string; error?: string };
      if (job.status === 'running' || job.status === 'queued' || job.status === 'pending') continue;
      if (job.status === 'done' && typeof job.response === 'string') return { ok: true, text: job.response };
      return { ok: false, kind: 'error', message: job.error ?? `The shared AI job ended with status "${job.status}".` };
    }
    return { ok: false, kind: 'timeout', message: 'The shared AI key took longer than 3 minutes.' };
  } catch {
    return { ok: false, kind: 'error', message: 'The shared AI endpoint could not be reached.' };
  }
}

/** Overall budget for one visitor request on the shared path. */
export const SHARED_BUDGET_MS = 180_000;
