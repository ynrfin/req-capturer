import { test, expect } from '@playwright/test';

test.describe('WebSocket Connection', () => {
  test.beforeEach(async ({ request }) => {
    await request.post('http://localhost:8080/clear-response');
    await request.post('http://localhost:8080/clear-requests');
  });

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
    // Navigate and check for empty state
    await page.goto('/');

    // Wait for page to load and WebSocket to connect
    await page.waitForTimeout(1000);

    // Check that empty state message exists somewhere on page
    await expect(page.getByText('No requests yet')).toBeVisible();
  });
});
