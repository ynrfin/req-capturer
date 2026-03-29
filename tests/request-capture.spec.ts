import { test, expect } from '@playwright/test';

test.describe('Request Capture', () => {
  test('captures and displays external requests', async ({ page, request }) => {
    await page.goto('/');

    // Send an external request to the server
    const response = await request.post('http://localhost:8080/api/test', {
      data: { message: 'test payload' },
    });

    expect(response.ok()).toBeTruthy();

    // Wait for request to appear in UI
    const postElement = page.locator('.request-method.method-POST').first();
    await expect(postElement).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('/api/test').first()).toBeVisible();
  });

  test('displays request details on click', async ({ page, request }) => {
    await page.goto('/');

    // Send a POST request with data
    await request.post('http://localhost:8080/test/data', {
      headers: { 'X-Custom-Header': 'test-value', 'Content-Type': 'application/json' },
      data: { key: 'value', number: 42 },
    });

    // Wait for request card
    await page.waitForSelector('.request-card', { timeout: 5000 });

    // Click on request to expand
    const requestCard = page.locator('.request-header').first();
    await requestCard.click();

    // Check details are visible
    const detailsTitle = page.locator('.details-title').first();
    await expect(detailsTitle).toBeVisible();
    await expect(page.getByText('test-value').first()).toBeVisible();

    // Check for JSON body content
    await expect(page.getByText('key')).toBeVisible();
    await expect(page.getByText('value')).toBeVisible();
  });

  test('captures GET requests with query parameters', async ({ page, request }) => {
    await page.goto('/');

    // Send GET request with query params
    await request.get('http://localhost:8080/search?q=test&page=1');

    // Wait for request
    await page.waitForSelector('.request-card', { timeout: 5000 });

    // Click to expand
    await page.locator('.request-header').first().click();

    // Check query parameters are shown
    await expect(page.locator('.details-title').filter({ hasText: 'Query Parameters' }).first()).toBeVisible();
    await expect(page.locator('.key-value-pair').filter({ hasText: /q:/ })).toBeVisible();
    await expect(page.locator('.key-value-pair').filter({ hasText: /test/ })).toBeVisible();
    await expect(page.locator('.key-value-pair').filter({ hasText: /page:/ })).toBeVisible();
    await expect(page.locator('.key-value-pair').filter({ hasText: /1/ })).toBeVisible();
  });

  test('shows multiple HTTP methods', async ({ page, request }) => {
    await page.goto('/');

    // Send different HTTP methods
    await request.get('http://localhost:8080/api/get');
    await request.post('http://localhost:8080/api/post', { data: {} });
    await request.put('http://localhost:8080/api/put', { data: {} });
    await request.delete('http://localhost:8080/api/delete');

    // Wait for all requests
    await page.waitForSelector('.request-card:nth-child(4)', { timeout: 5000 });

    // Check all methods are displayed
    await expect(page.locator('.request-method.method-GET').first()).toBeVisible();
    await expect(page.locator('.request-method.method-POST').first()).toBeVisible();
    await expect(page.locator('.request-method.method-PUT').first()).toBeVisible();
    await expect(page.locator('.request-method.method-DELETE').first()).toBeVisible();
  });

  test('clears all requests', async ({ page, request }) => {
    await page.goto('/');

    // Send some requests
    await request.get('http://localhost:8080/test1');
    await request.post('http://localhost:8080/test2', { data: {} });

    // Wait for requests
    await page.waitForSelector('.request-card:nth-child(2)', { timeout: 5000 });

    // Click Clear All
    await page.getByTestId('clear-btn').click();

    // Verify empty state is shown
    await expect(page.getByText('No requests yet')).toBeVisible();
    await expect(page.getByText('Send a request to any endpoint to see it here')).toBeVisible();
  });
});
