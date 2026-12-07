import { test, expect } from '@playwright/test';

/** Self-service sign-up through the real UI and API (see server/scripts/e2e-server.js). */

test.beforeEach(async ({ request }) => {
  expect((await request.post('/__e2e/reset')).ok()).toBeTruthy();
});

const NEW_USER = { name: 'Riley Park', email: 'riley@e2e.test', password: 'riley-password-123' };

async function fillRegister(page, who) {
  await page.getByLabel('Full name').fill(who.name);
  await page.getByLabel('Email').fill(who.email);
  await page.getByLabel('Password', { exact: true }).fill(who.password);
  await page.getByLabel('Confirm password').fill(who.confirm ?? who.password);
  await page.getByRole('button', { name: 'Create account' }).click();
}

test('a visitor can create an account from the sign-in page, land in the workspace, and sign back in', async ({ page }) => {
  await page.goto('/signin');
  await page.getByRole('link', { name: 'Create an account' }).click();
  await expect(page).toHaveURL(/\/register$/);
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();

  await fillRegister(page, NEW_USER);
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  // The session is real: a reload stays signed in.
  await page.reload();
  await expect(page).toHaveURL(/\/app$/);

  // Sign out, then sign in again with the new password.
  await page.context().clearCookies();
  await page.goto('/signin');
  await page.getByLabel('Email').fill(NEW_USER.email);
  await page.getByLabel('Password', { exact: true }).fill(NEW_USER.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/app$/);
});

test('the form explains each problem and shows server-side conflicts', async ({ page }) => {
  await page.goto('/register');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByText('Enter your email address.')).toBeVisible();
  await expect(page.getByText('Choose a password.')).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeFocused();

  await fillRegister(page, { ...NEW_USER, password: 'short' });
  await expect(page.getByText('Use at least 10 characters.')).toBeVisible();

  await fillRegister(page, { ...NEW_USER, confirm: 'something-else-123' });
  await expect(page.getByText('The passwords don’t match.')).toBeVisible();

  // An email that already has an account.
  await fillRegister(page, { ...NEW_USER, email: 'admin@e2e.test' });
  await expect(page.getByRole('alert')).toContainText('already exists');
  await expect(page).toHaveURL(/\/register$/);
});
