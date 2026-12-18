import type { AiMode } from '@/lib/types';

export function ModeBadge({ mode }: { mode: AiMode }) {
  if (mode === 'fallback')
    return <span data-testid="demo-fallback-badge" className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">demo fallback</span>;
  if (mode === 'shared')
    return <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">author&apos;s shared key</span>;
  return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">live · your key</span>;
}
