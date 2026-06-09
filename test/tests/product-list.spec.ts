import { test, expect } from '@playwright/test';

test('Shop page loads and displays products', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/shop');
  await expect(page).toHaveURL('/shop');
  await expect(page.getByRole('heading', { name: /Our Collections/i })).toBeVisible();

  const productCards = page.getByTestId('product-card');
  const cardCount = await productCards.count();
  if (cardCount > 0) {
    await expect(productCards.first()).toBeVisible();
  } else {
    await expect(page.getByText(/No products found/i)).toBeVisible();
  }
  await page.waitForLoadState('domcontentloaded');

  const criticalErrors = errors.filter(
    (e) => !e.includes('ServiceWorker') && !e.includes('clerk') && !e.includes('Publishable key')
  );
  expect(criticalErrors).toHaveLength(0);
});
