import { test, expect } from '@playwright/test';

test.describe('WebSocket Connection', () => {
  test('page loads and WebSocket connects', async ({ page }) => {
    await page.goto('/');

    // Check page title
    await expect(page).toHaveTitle(/HTTP Request Capture Server/);

    // Check status indicator
    const statusText = page.getByTestId('status-text');
    await expect(statusText).toBeVisible();

    // Wait for WebSocket to connect
    await expect(statusText).toHaveText('Connected');

    // Check status dot is green
    const statusDot = page.getByTestId('status-dot');
    await expect(statusDot).toHaveClass(/connected/);
  });

  test('shows empty state initially', async ({ page }) => {
    await page.goto('/');

    // Wait for page to load
    await page.waitForLoadState('networkidle');

    // Check for empty state message
    const emptyState = page.getByText('No requests yet');
    await expect(emptyState).toBeVisible();
    await expect(page.getByText('Send a request to any endpoint to see it here')).toBeVisible();
  });
});
