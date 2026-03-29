import { test, expect } from '@playwright/test';

test.describe('How To Section', () => {
  test('How To button exists', async ({ page }) => {
    await page.goto('/');

    const howToButton = page.getByTestId('how-to-btn');
    await expect(howToButton).toBeVisible();
  });

  test('toggles How To section visibility', async ({ page }) => {
    await page.goto('/');

    const howToButton = page.getByTestId('how-to-btn');
    const howToSection = page.locator('#howToSection');

    // Click to expand (or collapse)
    await howToButton.click();
    await page.waitForTimeout(500);

    // Check if expanded
    const isExpanded = await howToSection.evaluate(el => el.classList.contains('expanded'));
    expect(isExpanded).toBeDefined();

    // If expanded, collapse it. If collapsed, expand it.
    if (isExpanded) {
      await expect(page.getByText('Basic Usage')).toBeVisible();
      await expect(page.getByText('Limitations')).toBeVisible();
      await expect(page.getByText('Response Form Usage')).toBeVisible();
    } else {
      await expect(page.getByText('Basic Usage')).not.toBeVisible();
    }

    // Toggle again
    await howToButton.click();
    await page.waitForTimeout(500);

    // Check the opposite state
    const isExpandedAfter = await howToSection.evaluate(el => el.classList.contains('expanded'));
    expect(isExpandedAfter).toBe(!isExpanded);
  });

  test('displays usage documentation', async ({ page }) => {
    await page.goto('/');

    const howToButton = page.getByTestId('how-to-btn');
    await howToButton.click();

    // Check key sections exist
    await expect(page.getByText('Basic Usage')).toBeVisible();
    await expect(page.getByText('Limitations')).toBeVisible();
    await expect(page.getByText('Response Form Usage')).toBeVisible();
    await expect(page.getByText('Common Use Cases')).toBeVisible();
    await expect(page.getByText('WebSocket Connection')).toBeVisible();

    // Check example endpoints are shown
    await expect(page.getByText('/ws')).toBeVisible();
    await expect(page.getByText('/send-response')).toBeVisible();
    await expect(page.getByText('/requests')).toBeVisible();
  });
});
