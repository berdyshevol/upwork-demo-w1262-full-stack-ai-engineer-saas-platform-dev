'use client';
import { useState } from 'react';
import { describeListing, willUseByok, type DescriptionResult } from '@/lib/ai-client';
import { SHARED_HINT } from '@/lib/byok';
import { ModeBadge } from './ModeBadge';

export function DescriptionGenerator({ listingId }: { listingId: string }) {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [result, setResult] = useState<DescriptionResult | null>(null);

  async function run() {
    setBusy(true); setResult(null); setSlow(!willUseByok());
    try { setResult(await describeListing(listingId)); } finally { setBusy(false); setSlow(false); }
  }

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">AI marketing description</h2>
          <p className="text-sm text-slate-500">MLS-style copy written from this listing&apos;s facts.</p>
        </div>
        <button className="btn" onClick={run} disabled={busy}>{busy ? 'Generating…' : 'Generate description'}</button>
      </div>
      {busy && slow && <p className="mt-4 animate-pulse text-sm text-sky-700">{SHARED_HINT}</p>}
      {result && (
        <div className="mt-4 space-y-2">
          <ModeBadge mode={result.mode} />
          <p data-testid="ai-description" className="whitespace-pre-line leading-relaxed text-slate-800">{result.text}</p>
          {result.note && <p className="text-sm text-amber-700">{result.note}</p>}
        </div>
      )}
    </section>
  );
}
