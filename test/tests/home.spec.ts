import { test, expect } from '@playwright/test';

test('Home page loads without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL('/');
  const hero = page.getByTestId('home-hero');
  await expect(hero).toBeVisible();
  await expect(hero.getByRole('heading', { name: 'Aura-e-Awadh' })).toBeVisible();
  await page.waitForLoadState('domcontentloaded');

  const criticalErrors = errors.filter(
    (e) => !e.includes('ServiceWorker') && !e.includes('clerk') && !e.includes('Publishable key')
  );
  expect(criticalErrors).toHaveLength(0);
});
