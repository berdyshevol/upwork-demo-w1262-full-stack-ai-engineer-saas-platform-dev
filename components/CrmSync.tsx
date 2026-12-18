'use client';
import { useState, useTransition } from 'react';
import { syncToCrm } from '@/app/actions';

type Result = Awaited<ReturnType<typeof syncToCrm>>;

export function CrmSync({ contactId }: { contactId: string }) {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, start] = useTransition();
  return (
    <section className="card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">CRM integration (HubSpot-style)</h2>
          <p className="text-sm text-slate-500">Maps this contact + your lead tag to an outbound payload. Simulated — no external call is made.</p>
        </div>
        <button className="btn-ghost" disabled={pending} onClick={() => start(async () => setResult(await syncToCrm(contactId)))}>
          {pending ? 'Syncing…' : 'Sync to CRM'}
        </button>
      </div>
      {result && (result.ok ? (
        <div className="space-y-2">
          <p className="text-sm"><span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Synced (simulated)</span>
            <span className="ml-2 text-slate-500">record {result.externalId} · {new Date(result.syncedAt).toLocaleTimeString()}</span></p>
          <pre data-testid="crm-payload" className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(result.payload, null, 2)}</pre>
        </div>
      ) : <p className="text-sm text-rose-700">{result.error}</p>)}
    </section>
  );
}
