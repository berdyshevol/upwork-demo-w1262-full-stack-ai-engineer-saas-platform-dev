'use client';
// Returns a model instance for the visitor's saved {provider, apiKey, model}.
// Calls go browser -> provider directly; the Vercel server never sees the key.
import type { LanguageModel } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import type { Byok } from './byok';
import { createMockModel } from './mock-model';

export function getModel(byok: Byok): LanguageModel {
  switch (byok.provider) {
    case 'anthropic':
      return createAnthropic({
        apiKey: byok.apiKey,
        // Anthropic's equivalent of dangerouslyAllowBrowser.
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      })(byok.model);
    case 'openai':
      return createOpenAI({ apiKey: byok.apiKey })(byok.model);
    case 'google':
      return createGoogleGenerativeAI({ apiKey: byok.apiKey })(byok.model);
    case 'mock':
      // Test sentinel {"provider":"mock"}: deterministic, no network.
      return createMockModel();
  }
}
