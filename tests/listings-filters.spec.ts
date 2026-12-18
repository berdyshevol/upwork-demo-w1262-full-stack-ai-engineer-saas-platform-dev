import { test, expect } from '@playwright/test';

test('AC1: filtering to Dallas / 3+ beds / <=$500k updates the URL and the URL reproduces the results in a new tab', async ({ page, context }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/listings/);
  await expect(page.getByTestId('listing-card')).toHaveCount(24);

  await page.getByLabel('City').selectOption('Dallas');
  await page.getByLabel('Min beds').selectOption('3');
  await page.getByLabel('Max price').selectOption('500000');

  await expect(page).toHaveURL(/city=Dallas/);
  await expect(page).toHaveURL(/minBeds=3/);
  await expect(page).toHaveURL(/maxPrice=500000/);
  await expect(page.getByTestId('listing-card')).toHaveCount(4);
  const ids = (await page.getByTestId('listing-id').allTextContents()).sort();

  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.getByTestId('listing-card')).toHaveCount(4);
  expect((await other.getByTestId('listing-id').allTextContents()).sort()).toEqual(ids);
  await expect(other.getByLabel('City')).toHaveValue('Dallas');
});

test('AC1 edge: filters with no matches show an empty state and can be cleared', async ({ page }) => {
  await page.goto('/listings?city=Austin&maxPrice=200000');
  await expect(page.getByTestId('listing-card')).toHaveCount(0);
  await expect(page.getByText('No listings match these filters')).toBeVisible();
  await page.getByRole('link', { name: 'Clear filters' }).click();
  await expect(page.getByTestId('listing-card')).toHaveCount(24);
});

test('Listing detail shows facts, the listing agent and the brokerage', async ({ page }) => {
  await page.goto('/listings/L-101');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Dallas');
  await expect(page.getByTestId('listing-agent')).toContainText('Maya Thompson');
  await expect(page.getByTestId('listing-brokerage')).toContainText('Trinity Oak Realty');
  await page.getByTestId('listing-agent').getByRole('link').first().click();
  await expect(page).toHaveURL(/\/contacts\/c1$/);
});
