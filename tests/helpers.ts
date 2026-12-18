import type { Page } from '@playwright/test';

/** Seeds the BYOK sentinel that lib/llm.ts turns into a deterministic mock model. */
export async function useMockKey(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'byok',
      JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' }),
    );
  });
}

export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';
