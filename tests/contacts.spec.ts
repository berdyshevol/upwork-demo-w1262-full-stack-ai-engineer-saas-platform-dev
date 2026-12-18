import { test, expect } from '@playwright/test';

test('Contacts page lists brokerages with their agents, and agents link to their listings', async ({ page }) => {
  await page.goto('/contacts');
  const company = page.getByTestId('company-co1');
  await expect(company).toContainText('Trinity Oak Realty');
  await company.getByRole('link', { name: 'Maya Thompson' }).click();
  await expect(page).toHaveURL(/\/contacts\/c1$/);
  await expect(page.getByTestId('contact-listings').getByRole('link', { name: /L-101/ })).toBeVisible();
});

test('AC3: tagging a contact "Hot" with a note survives a full page reload', async ({ page }) => {
  await page.goto('/contacts/c3');
  await page.getByLabel('Hot').check();
  await page.getByLabel('Note').fill('Wants 4-bed in Lakewood, pre-approved to $520k');
  await page.getByRole('button', { name: 'Save lead' }).click();
  await expect(page.getByTestId('lead-status')).toContainText('Hot');

  await page.reload();
  await expect(page.getByTestId('lead-status')).toContainText('Hot');
  await expect(page.getByLabel('Hot')).toBeChecked();
  await expect(page.getByLabel('Note')).toHaveValue('Wants 4-bed in Lakewood, pre-approved to $520k');

  // It lives in the visitor's cookie, not server memory.
  const cookies = await page.context().cookies();
  expect(cookies.find((c) => c.name === 'pd_leads')).toBeTruthy();
});

test('AC4: "Sync to CRM" shows a mapped JSON payload with name, email, company and lead tag', async ({ page }) => {
  await page.goto('/contacts/c5');
  await page.getByLabel('Warm').check();
  await page.getByLabel('Note').fill('Relocating from Denver in March');
  await page.getByRole('button', { name: 'Save lead' }).click();
  await expect(page.getByTestId('lead-status')).toContainText('Warm');

  await page.getByRole('button', { name: 'Sync to CRM' }).click();
  await expect(page.getByText('Synced (simulated)')).toBeVisible();
  const payload = page.getByTestId('crm-payload');
  await expect(payload).toContainText('"firstname": "Diego"');
  await expect(payload).toContainText('"email": "diego.ramirez@bartoncreekprops.com"');
  await expect(payload).toContainText('"company": "Barton Creek Properties"');
  await expect(payload).toContainText('"hs_lead_status": "WARM"');
});

test('AC4 edge: syncing an untagged contact still maps fields with an empty lead tag', async ({ page }) => {
  await page.goto('/contacts/c12');
  await page.getByRole('button', { name: 'Sync to CRM' }).click();
  await expect(page.getByText('Synced (simulated)')).toBeVisible();
  await expect(page.getByTestId('crm-payload')).toContainText('"hs_lead_status": null');
});
