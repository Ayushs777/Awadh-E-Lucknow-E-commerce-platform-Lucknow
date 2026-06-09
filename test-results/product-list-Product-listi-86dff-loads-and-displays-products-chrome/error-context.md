# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-list.spec.ts >> Product listing page loads and displays products
- Location: test\tests\product-list.spec.ts:3:5

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3000/products", waiting until "load"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('Product listing page loads and displays products', async ({ page }) => {
> 4  |   await page.goto('/products');
     |              ^ Error: page.goto: Test timeout of 60000ms exceeded.
  5  |   await expect(page).toHaveURL('/products');
  6  |   // Check that at least one product card is visible
  7  |   const productCards = page.locator('[data-testid=product-card]');
  8  |   await expect(productCards).toHaveCountGreaterThan(0);
  9  |   // No console errors
  10 |   const errors: string[] = [];
  11 |   page.on('console', msg => {
  12 |     if (msg.type() === 'error') errors.push(msg.text());
  13 |   });
  14 |   await page.waitForLoadState('networkidle');
  15 |   expect(errors).toHaveLength(0);
  16 | });
  17 | 
```