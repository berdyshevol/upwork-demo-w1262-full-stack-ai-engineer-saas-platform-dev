// Seeded, deterministic answers used when no live model is available
// (no key and the shared endpoint is off, or the model call failed).
// It still runs the real tools, so the trace and cited ids are true.
import { CITIES, formatPrice, getListing, getContactById, getCompanyById, type Listing } from './data';
import { getCompany, resultCount, searchListings, type SearchListingsArgs } from './tools';
import type { AgentResult, TraceStep } from './types';

/** Pulls city / min beds / max price out of a natural-language question. */
export function parseQuestion(q: string): SearchListingsArgs {
  const args: SearchListingsArgs = {};
  const lower = q.toLowerCase();
  const city = CITIES.find((c) => lower.includes(c.toLowerCase()));
  if (city) args.city = city;
  const beds = lower.match(/(\d+)\s*\+?\s*-?\s*(?:bed|br\b|bd\b|bedroom)/);
  if (beds) args.minBeds = Number(beds[1]);
  const price = lower.match(/(?:under|below|less than|max(?:imum)?|up to|<=?|≤)\s*\$?\s*([\d.,]+)\s*(k|m|million)?/);
  if (price) {
    let n = Number(price[1].replace(/,/g, ''));
    if (price[2] === 'k') n *= 1_000;
    if (price[2] === 'm' || price[2] === 'million') n *= 1_000_000;
    if (Number.isFinite(n) && n > 0) args.maxPrice = Math.round(n);
  }
  return args;
}

type Hit = ReturnType<typeof searchListings>[number];

export function topCompanyId(hits: Hit[]): string | undefined {
  const counts = new Map<string, number>();
  for (const h of hits) counts.set(h.companyId, (counts.get(h.companyId) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

export function composeAnswer(args: SearchListingsArgs, hits: Hit[]): string {
  if (hits.length === 0) return 'No listings in the seed data match that search. Try a higher price cap or fewer bedrooms.';
  const crit = [args.city, args.minBeds != null ? `${args.minBeds}+ beds` : '', args.maxPrice ? `under ${formatPrice(args.maxPrice)}` : '']
    .filter(Boolean).join(', ');
  const lines = hits.slice(0, 8).map((h) => `- ${h.id}: ${h.address} — ${formatPrice(h.price)}, ${h.beds} bd / ${h.baths} ba, listed by ${h.contactName}`);
  const top = topCompanyId(hits);
  const co = top ? getCompanyById(top) : undefined;
  const n = hits.filter((h) => h.companyId === top).length;
  return [
    `I found ${hits.length} listing${hits.length === 1 ? '' : 's'}${crit ? ` matching ${crit}` : ''}:`,
    ...lines,
    co ? `${co.name} has the most of them (${n}).` : '',
  ].filter(Boolean).join('\n');
}

export function cannedAgent(question: string, note?: string): AgentResult {
  const args = parseQuestion(question);
  const hits = searchListings(args);
  const trace: TraceStep[] = [{ tool: 'searchListings', args, count: hits.length }];
  const top = topCompanyId(hits);
  if (top) trace.push({ tool: 'getCompany', args: { id: top }, count: resultCount(getCompany({ id: top })) });
  return { answer: composeAnswer(args, hits), trace, mode: 'fallback', note };
}

export function cannedDescription(l: Listing): string {
  const agent = getContactById(l.contactId);
  const co = agent ? getCompanyById(agent.companyId) : undefined;
  return `Welcome to ${l.address} — a ${l.beds}-bedroom, ${l.baths}-bath ${l.city} home with ${l.sqft.toLocaleString('en-US')} square feet of thoughtfully planned living space, offered at ${formatPrice(l.price)}. ` +
    `Bright, open living areas flow into a kitchen made for weeknight dinners and weekend hosting, while the bedrooms give everyone room to spread out. ` +
    `Close to the best of ${l.city}'s dining, parks and commuter routes. ` +
    `Schedule a private showing with ${agent?.name ?? 'the listing agent'}${co ? ` of ${co.name}` : ''}.`;
}

export const listingForDescription = getListing;
