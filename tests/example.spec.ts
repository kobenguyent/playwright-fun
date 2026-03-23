import { test, expect } from '@playwright/test';

test.describe('Playwright website', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://playwright.dev/');
  });

  test('homepage has correct title', async ({ page }) => {
    await expect(page).toHaveTitle(/Playwright/);
  });

  test('"Get started" link navigates to the intro page', async ({ page }) => {
    const getStarted = page.getByRole('link', { name: 'Get started' });

    await expect(getStarted).toHaveAttribute('href', '/docs/intro');

    await getStarted.click();

    await expect(page).toHaveURL(/.*intro/);
  });
});
