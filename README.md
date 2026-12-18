# PropDesk AI — Real-Estate Listings + Contacts CRM with an AI Agent

## Live demo

https://upwork-demo-w1262-full-stack-ai-eng.vercel.app


A small PropTech SaaS slice built with Next.js (App Router), TypeScript (strict), Tailwind and the Vercel AI SDK.

## What it demonstrates

- **Listings** (`/listings`): 24 seeded Texas listings (Dallas, Austin, Houston). The city, min-beds and max-price filters live in the URL (`?city=&minBeds=&maxPrice=`), so any filtered view can be shared.
- **Listing detail** (`/listings/[id]`): property facts, the listing agent (contact) and the brokerage (company), plus an **AI marketing description** generator.
- **Contacts & Companies** (`/contacts`, `/contacts/[id]`): 6 brokerages and 12 agents, each agent linked to their listings.
  - **Lead tags and notes** (Hot / Warm / Cold plus a short note) are stored in the `pd_leads` cookie in the visitor's browser. They are written by a server action and survive reloads. Nothing a visitor writes is kept in server memory, because serverless instances don't share state.
  - **Sync to CRM** maps the contact and lead tag to a HubSpot-style `POST /crm/v3/objects/contacts` payload and shows a simulated success status. No external call is made.
- **AI Assistant** (`/assistant`): an LLM agent with three typed tools (`searchListings`, `getContact`, `getCompany`). Tool arguments are validated with Zod and the agent is capped at 4 tool steps. Every answer comes with a trace of each tool call, its arguments and its result count. Cited listing IDs (e.g. `L-101`) link to their detail pages.

### How the AI is wired (bring your own key)

1. **Your own key (fast):** in `/settings`, pick Anthropic, OpenAI or Google, paste a key and pick a model. The key is saved only in your browser's `localStorage` (`byok`). Calls go straight from your browser to the provider through the AI SDK (`generateText` with tools), so the PropDesk server never sees the key.
2. **Author's shared endpoint (slow, no key needed):** without a key, `POST /api/agent` and `POST /api/describe` send prompts to a queued endpoint set by the `DEMO_LLM_URL` env var, which is injected at deploy time. That endpoint has no native tool calling, so the agent loop is made explicit: the model plans tool calls as JSON, the server validates them with Zod and runs them, then the model writes the answer from the results. This path takes seconds to minutes and gives up after about 3 minutes.
3. **Demo fallback:** if neither of the above is available, or a call fails, the app returns a seeded answer, trace and description built from the real tools. These are marked with a **demo fallback** badge.

The repo contains no provider key of any kind.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Optionally, set `DEMO_LLM_URL` to enable the shared-key fallback. Without it, the app uses your own key or the demo fallback.

## Tests

The Playwright acceptance tests drive the real UI. They stub the LLM with a deterministic mock model (`localStorage.byok = {"provider":"mock",...}`) and run with `DEMO_LLM_URL` unset.

```bash
pnpm exec playwright install chromium
pnpm test                 # or PORT=3100 pnpm test if :3000 is taken
```

## Next steps (not built)

- A real database for leads shared across a team.
- Auth and multi-tenant orgs.
- Real HubSpot or Salesforce OAuth sync.
- MLS/IDX ingestion.
- A Python (FastAPI) enrichment worker.
