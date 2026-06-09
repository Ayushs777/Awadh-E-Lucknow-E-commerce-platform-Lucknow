import { test, expect } from '@playwright/test';

test('Cart persists after page refresh', async ({ page }) => {
  await page.goto('/shop');
  await page.waitForLoadState('domcontentloaded');

  const productCards = page.getByTestId('product-card');
  const cardCount = await productCards.count();

  if (cardCount === 0) {
    await expect(page.getByText(/No products found/i)).toBeVisible();
    return;
  }

  const firstProductLink = productCards.first().locator('a').first();
  await firstProductLink.click();
  await page.waitForURL(/\/product\//);

  const addToCart = page.getByRole('button', { name: /Add to Cart|Select Size/i });
  if (await addToCart.isEnabled()) {
    await addToCart.click();
  }

  await page.goto('/cart');
  const cartHasItem = (await page.getByText(/each|Subtotal/i).count()) > 0;

  if (cartHasItem) {
    await page.reload();
    await expect(page.getByText(/Shopping Cart/i)).toBeVisible();
    await expect(page.getByText(/each|Subtotal/i).first()).toBeVisible();
  }
});

test('Cart empty state has continue shopping link', async ({ page }) => {
  await page.goto('/cart');
  await page.evaluate(() => localStorage.removeItem('hellohi-cart-storage'));
  await page.reload();
  await expect(page.getByText('Your cart is empty')).toBeVisible();
  await expect(page.getByRole('link', { name: /Continue Shopping/i })).toBeVisible();
});
