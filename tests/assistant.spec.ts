import { test, expect } from '@playwright/test';
import { useMockKey, BYOK_HINT } from './helpers';

test('AC2: the assistant answers a listings question with a visible tool-call trace and cited IDs open the right detail pages', async ({ page }) => {
  await useMockKey(page);
  await page.goto('/assistant');
  await page.getByLabel('Ask the assistant').fill(
    'Which 3-bed Dallas listings under $500k are there, and which brokerage has the most?',
  );
  await page.getByRole('button', { name: 'Ask' }).click();

  const answer = page.getByTestId('agent-answer');
  await expect(answer).toBeVisible();
  await expect(page.getByTestId('demo-fallback-badge')).toHaveCount(0);

  const steps = page.getByTestId('trace-step');
  await expect(steps.first()).toContainText('searchListings');
  await expect(steps.first()).toContainText('"city":"Dallas"');
  await expect(steps.first()).toContainText('4 results');
  await expect(page.getByTestId('trace-step').filter({ hasText: 'getCompany' })).toHaveCount(1);

  const cited = answer.getByRole('link', { name: /^L-\d{3}$/ });
  expect(await cited.count()).toBeGreaterThanOrEqual(4);
  const firstId = (await cited.first().textContent())!.trim();
  await cited.first().click();
  await expect(page).toHaveURL(new RegExp(`/listings/${firstId}$`));
  await expect(page.getByTestId('listing-id-heading')).toHaveText(firstId);
  await expect(page.getByTestId('listing-agent')).toBeVisible();
});

test('Description generator returns marketing copy with a key (mock model)', async ({ page }) => {
  await useMockKey(page);
  await page.goto('/listings/L-102');
  await page.getByRole('button', { name: 'Generate description' }).click();
  const desc = page.getByTestId('ai-description');
  await expect(desc).toContainText('Dallas');
  await expect(page.getByTestId('demo-fallback-badge')).toHaveCount(0);
});

test('AC5: with no API key, assistant and description show "demo fallback" content, the BYOK hint, and no error screen', async ({ page }) => {
  await page.goto('/assistant');
  await page.getByLabel('Ask the assistant').fill('3-bed homes under $500k in Dallas and who lists them');
  await page.getByRole('button', { name: 'Ask' }).click();
  await expect(page.getByTestId('demo-fallback-badge')).toBeVisible();
  await expect(page.getByTestId('agent-answer')).toContainText('L-101');
  await expect(page.getByTestId('trace-step').first()).toContainText('searchListings');
  await expect(page.getByText(BYOK_HINT).first()).toBeVisible();
  await expect(page.getByText(/application error|unhandled/i)).toHaveCount(0);

  await page.goto('/listings/L-103');
  await page.getByRole('button', { name: 'Generate description' }).click();
  await expect(page.getByTestId('ai-description')).toBeVisible();
  await expect(page.getByTestId('demo-fallback-badge')).toBeVisible();
  await expect(page.getByText(BYOK_HINT).first()).toBeVisible();
});

test('Settings saves one byok blob, updates labels per provider, and Clear wipes it', async ({ page }) => {
  await page.goto('/settings');
  await page.getByLabel('Provider').selectOption('openai');
  await expect(page.getByLabel('OpenAI API key')).toBeVisible();
  await expect(page.getByLabel('Model')).toHaveValue('gpt-4o-mini');
  await page.getByLabel('OpenAI API key').fill('sk-test-123');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved')).toBeVisible();
  const saved = await page.evaluate(() => localStorage.getItem('byok'));
  expect(JSON.parse(saved!)).toEqual({ provider: 'openai', apiKey: 'sk-test-123', model: 'gpt-4o-mini' });
  await page.getByRole('button', { name: 'Clear' }).click();
  expect(await page.evaluate(() => localStorage.getItem('byok'))).toBeNull();
});
