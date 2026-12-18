const STYLE = { hot: 'bg-rose-100 text-rose-700', warm: 'bg-orange-100 text-orange-700', cold: 'bg-sky-100 text-sky-700' } as const;
const LABEL = { hot: 'Hot', warm: 'Warm', cold: 'Cold' } as const;

export function LeadPill({ tag }: { tag: keyof typeof STYLE }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[tag]}`}>{LABEL[tag]} lead</span>;
}
