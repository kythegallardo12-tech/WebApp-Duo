import { test, expect } from '@playwright/test';

/** Light, dark and system themes: the default, the saved choice, and no flash of the wrong one. */

const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme);

test('the theme follows the system until one is chosen, and the choice survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await theme(page)).toBe('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(() => theme(page)).toBe('light');

  // system → light → dark
  await page.getByRole('button', { name: 'Theme: system. Switch to light' }).click();
  await page.getByRole('button', { name: 'Theme: light. Switch to dark' }).click();
  expect(await theme(page)).toBe('dark');
  await page.reload();
  expect(await theme(page)).toBe('dark');
  await expect(page.getByRole('button', { name: 'Theme: dark. Switch to system' })).toBeVisible();
});

test('the saved theme is set before the page has anything to paint', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => {
    localStorage.setItem('stockflow-theme', 'dark');
    // What the theme was at the moment <body> appeared.
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      window.themeAtBody = document.documentElement.dataset.theme;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/signin');
  await expect(page.getByRole('heading', { name: 'Sign in to StockFlow' })).toBeVisible();
  expect(await page.evaluate(() => window.themeAtBody)).toBe('dark');
});

test('Settings offers all three themes to the keyboard', async ({ page, request }) => {
  expect((await request.post('/__e2e/reset')).ok()).toBeTruthy();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/app/settings');
  await page.getByLabel('Email').fill('staff@e2e.test');
  await page.getByLabel('Password', { exact: true }).fill('e2e-staff-password-123');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const group = page.getByRole('radiogroup', { name: 'Theme' });
  await expect(group.getByRole('radio', { name: 'System' })).toBeChecked();
  await group.getByRole('radio', { name: 'System' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(group.getByRole('radio', { name: 'Dark' })).toBeChecked();
  expect(await theme(page)).toBe('dark');
});
