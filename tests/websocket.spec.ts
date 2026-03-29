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

    // Wait for page to load and WebSocket to connect
    await page.waitForTimeout(2000);

    // Check for empty state message in requests container
    const requestsContainer = page.getByTestId('requests-container');
    await expect(requestsContainer).toContainText('No requests yet');
    await expect(requestsContainer).toContainText('Send a request to any endpoint to see it here');
  });
});
