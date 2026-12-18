// The agent's three typed tools. Pure functions over the seed data, so the
// same implementation runs in the browser (BYOK path) and on the server
// (shared-key path). Arguments are validated with Zod on every path.
import { z } from 'zod';
import { companies, contacts, listings, CITIES, type Listing } from './data';

export const searchListingsArgs = z.object({
  city: z.enum(CITIES as [string, ...string[]]).optional().describe('Dallas, Austin or Houston'),
  minBeds: z.number().int().min(0).max(10).optional(),
  maxPrice: z.number().int().positive().optional().describe('Maximum list price in USD'),
  minPrice: z.number().int().positive().optional(),
});
export const getContactArgs = z.object({ id: z.string().describe('Contact id, e.g. c1') });
export const getCompanyArgs = z.object({ id: z.string().describe('Company id, e.g. co1') });

export type SearchListingsArgs = z.infer<typeof searchListingsArgs>;

export function searchListings(args: SearchListingsArgs) {
  return listings
    .filter((l) => !args.city || l.city === args.city)
    .filter((l) => args.minBeds == null || l.beds >= args.minBeds)
    .filter((l) => args.maxPrice == null || l.price <= args.maxPrice)
    .filter((l) => args.minPrice == null || l.price >= args.minPrice)
    .map((l) => {
      const contact = contacts.find((c) => c.id === l.contactId)!;
      return { ...l, contactName: contact.name, companyId: contact.companyId };
    });
}

export function getContact({ id }: { id: string }) {
  const c = contacts.find((x) => x.id === id);
  if (!c) return null;
  return { ...c, listingIds: listings.filter((l) => l.contactId === c.id).map((l) => l.id) };
}

export function getCompany({ id }: { id: string }) {
  const co = companies.find((x) => x.id === id);
  if (!co) return null;
  return { ...co, contacts: contacts.filter((c) => c.companyId === co.id).map((c) => ({ id: c.id, name: c.name })) };
}

export const TOOL_NAMES = ['searchListings', 'getContact', 'getCompany'] as const;
export type ToolName = (typeof TOOL_NAMES)[number];

/** Validates args with the tool's Zod schema and runs it. Throws on bad args. */
export function runTool(name: ToolName, rawArgs: unknown) {
  switch (name) {
    case 'searchListings': return searchListings(searchListingsArgs.parse(rawArgs));
    case 'getContact': return getContact(getContactArgs.parse(rawArgs));
    case 'getCompany': return getCompany(getCompanyArgs.parse(rawArgs));
  }
}

export function resultCount(result: unknown): number {
  if (Array.isArray(result)) return result.length;
  return result ? 1 : 0;
}

export const TOOL_DESCRIPTIONS: Record<ToolName, string> = {
  searchListings: 'Search property listings. Args: {city?: "Dallas"|"Austin"|"Houston", minBeds?: int, maxPrice?: int USD, minPrice?: int USD}. Returns listings with id, address, price, beds, contactName, companyId.',
  getContact: 'Get a listing agent by id (e.g. "c1"). Returns name, email, phone, companyId, listingIds.',
  getCompany: 'Get a brokerage by id (e.g. "co1"). Returns name, city, website and its agents.',
};

export const AGENT_SYSTEM = `You are PropDesk AI, an assistant for a Texas real-estate brokerage CRM.
Use the tools to look up listings, agents (contacts) and brokerages (companies). Never invent listings.
Always cite listing ids exactly as written (e.g. L-101). Be concise: a short paragraph or a bulleted list.`;

/** Short, compact digest of a listing for prompts (keeps the request body small). */
export const listingDigest = (l: Listing & { contactName?: string; companyId?: string }) =>
  `${l.id} ${l.address}, ${l.city} $${l.price} ${l.beds}bd/${l.baths}ba ${l.sqft}sqft ${l.status} agent=${l.contactName ?? l.contactId} brokerage=${l.companyId ?? ''}`;
