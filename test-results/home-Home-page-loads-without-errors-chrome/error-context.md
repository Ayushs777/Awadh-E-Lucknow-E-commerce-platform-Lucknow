# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home.spec.ts >> Home page loads without errors
- Location: test\tests\home.spec.ts:3:5

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://localhost:3000/", waiting until "load"

```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('Home page loads without errors', async ({ page }) => {
> 4  |   await page.goto('/');
     |              ^ Error: page.goto: Test timeout of 60000ms exceeded.
  5  |   await expect(page).toHaveURL('/');
  6  |   // Ensure main hero component exists
  7  |   const hero = page.locator('data-testid=home-hero');
  8  |   await expect(hero).toBeVisible();
  9  |   // No console errors
  10 |   const errors = [] as string[];
  11 |   page.on('console', msg => {
  12 |     if (msg.type() === 'error') errors.push(msg.text());
  13 |   });
  14 |   await page.waitForLoadState('networkidle');
  15 |   expect(errors).toHaveLength(0);
  16 | });
  17 | 
```