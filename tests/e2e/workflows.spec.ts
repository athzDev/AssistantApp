import { test } from '@playwright/test';

test.describe('TaskPilot workflows', () => {
  test.skip(true, 'Integration tests require authenticated Google accounts and are skipped by default.');

  test('creates a task from natural language command', async ({ page }) => {
    await page.goto('http://localhost:3000');
  });

  test('summarizes emails from today', async ({ page }) => {
    await page.goto('http://localhost:3000/emails');
  });

  test('creates a calendar event via natural language', async ({ page }) => {
    await page.goto('http://localhost:3000/meetings');
  });
});
