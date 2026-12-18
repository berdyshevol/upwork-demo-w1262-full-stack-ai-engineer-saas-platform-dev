// POST /api/describe — listing description on the author's shared key.
import { NextResponse } from 'next/server';
import { getListing } from '@/lib/data';
import { askShared, sharedConfigured, SHARED_BUDGET_MS } from '@/lib/shared-llm';

export const runtime = 'nodejs';
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { listingId?: unknown };
  const l = typeof body.listingId === 'string' ? getListing(body.listingId) : undefined;
  if (!l) return NextResponse.json({ error: 'Unknown listing.' }, { status: 404 });
  if (!sharedConfigured()) return NextResponse.json({ unavailable: true });

  const prompt = `Write a 70-110 word MLS-style marketing description for this Texas home. Warm, specific, no exaggeration, no emojis, no headings. End with a call to schedule a showing. Reply with the description only.
Listing: ${l.address}, ${l.city} TX — ${l.beds} bed, ${l.baths} bath, ${l.sqft} sqft, $${l.price.toLocaleString('en-US')}, status ${l.status}`;
  const r = await askShared(prompt, Date.now() + SHARED_BUDGET_MS);
  if (!r.ok) return NextResponse.json({ error: r.message }, { status: r.kind === 'rate-limited' ? 429 : 502 });
  return NextResponse.json({ text: r.text.trim() });
}
