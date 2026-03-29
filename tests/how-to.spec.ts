import { test, expect } from '@playwright/test';

test.describe('How To Section', () => {
  test('How To button exists', async ({ page }) => {
    await page.goto('/');

    const howToButton = page.getByTestId('how-to-btn');
    await expect(howToButton).toBeVisible();
  });

  test('How To section is collapsed by default', async ({ page }) => {
    await page.goto('/');

    const howToSection = page.locator('#howToSection');

    // Check if section exists in DOM
    await expect(howToSection).toBeAttached();

    // Check if it's collapsed (no expanded class)
    await expect(howToSection).not.toHaveClass(/expanded/);

    // Check that content is not visible
    await expect(page.getByText('Basic Usage')).not.toBeVisible();
  });

  test('toggles How To section visibility', async ({ page }) => {
    await page.goto('/');

    const howToButton = page.getByTestId('how-to-btn');
    const howToSection = page.locator('#howToSection');

    // Click to expand
    await howToButton.click();
    await expect(howToSection).toHaveClass(/expanded/);

    // Check content is visible
    await expect(page.getByText('Basic Usage')).toBeVisible();
    await expect(page.getByText('Limitations')).toBeVisible();
    await expect(page.getByText('Response Form Usage')).toBeVisible();

    // Click to collapse
    await howToButton.click();
    await expect(howToSection).not.toHaveClass(/expanded/);

    // Content should be hidden
    await expect(page.getByText('Basic Usage')).not.toBeVisible();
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
