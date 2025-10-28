import { test, expect } from '@playwright/test';

test('shows sign in button on homepage', async ({ page }) => {
  await page.goto('http://localhost:3000');
  await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
});
