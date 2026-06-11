import { test, expect } from '@playwright/test';

const publicPages = [
  { path: '/', title: 'Aura-e-Awadh' },
  { path: '/cart', heading: /Shopping Cart/i },
  { path: '/contact', heading: /Contact/i },
  { path: '/search?q=shirts', heading: /Results for|Search Products/i },
  { path: '/privacy-policy', heading: /Privacy/i },
  { path: '/return-policy', heading: /Return/i },
];

for (const pageInfo of publicPages) {
  test(`Public page ${pageInfo.path} loads`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    const response = await page.goto(pageInfo.path, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBeLessThan(500);

    if (pageInfo.title) {
      await expect(page).toHaveTitle(new RegExp(pageInfo.title, 'i'));
    }
    if (pageInfo.heading) {
      await expect(page.getByRole('heading', { name: pageInfo.heading }).first()).toBeVisible({
        timeout: 30000,
      });
    }

    const criticalErrors = errors.filter(
      (e) =>
        !e.includes('ServiceWorker') &&
        !e.includes('clerk') &&
        !e.includes('Publishable key') &&
        !e.includes('Failed to load resource')
    );
    expect(criticalErrors).toHaveLength(0);
  });
}

test('/products redirects to /shop', async ({ page }) => {
  await page.goto('/products');
  await expect(page).toHaveURL(/\/shop/);
});

test('Checkout with empty cart shows empty state', async ({ page }) => {
  await page.goto('/checkout');
  await expect(page.getByText('Your cart is empty')).toBeVisible({ timeout: 30000 });
});

test('Mock payment API responds', async ({ request }) => {
  const res = await request.post('/api/mock-payment', {
    data: { amount: 1000, orderId: 'test_order_1' },
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.status).toBe('captured');
  expect(body.razorpay_payment_id).toContain('pay_mock_');
});
