import { test, expect } from '@playwright/test';

test.describe('Request Capture', () => {
  test.beforeEach(async ({ request }) => {
    await request.post('http://localhost:8080/clear-response');
    await request.post('http://localhost:8080/clear-requests');
  });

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
    const bodyElement = page.locator('.details-title').filter({ hasText: 'Body' }).locator('..').locator('.details-content').first();
    await expect(bodyElement).toContainText('"key"');
    await expect(bodyElement).toContainText('"value"');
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
    const queryParamsSection = page.locator('.details-title').filter({ hasText: 'Query Parameters' }).locator('..').locator('.details-content').first();
    await expect(queryParamsSection).toBeVisible();
    await expect(queryParamsSection).toContainText('q:');
    await expect(queryParamsSection).toContainText('test');
    await expect(queryParamsSection).toContainText('page:');
    await expect(queryParamsSection).toContainText('1');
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

  test('displays request body correctly in UI', async ({ page, request }) => {
    await page.goto('/');

    // Send a POST request with complex JSON body
    const testBody = {
      message: 'hello world',
      number: 42,
      nested: {
        key: 'value',
        array: [1, 2, 3]
      }
    };

    await request.post('http://localhost:8080/api/body-test', {
      headers: { 'Content-Type': 'application/json' },
      data: testBody,
    });

    // Wait for request to appear
    await page.waitForSelector('.request-card', { timeout: 5000 });

    // Click to expand request details
    await page.locator('.request-header').first().click();

    // Verify Body section is visible and wait for content
    await expect(page.locator('.details-title').filter({ hasText: 'Body' }).first()).toBeVisible();
    await page.waitForTimeout(500);

    // Verify body type is correctly identified as JSON
    await expect(page.getByText(/Body \(json\)/).first()).toBeVisible();

    // Verify JSON content is displayed correctly (not base64 encoded)
    const bodyElement = page.locator('.details-title').filter({ hasText: 'Body' }).locator('..').locator('.details-content').first();
    await expect(bodyElement).toContainText('"message"');
    await expect(bodyElement).toContainText('"hello world"');
    await expect(bodyElement).toContainText('"number"');
    await expect(bodyElement).toContainText('42');
    await expect(bodyElement).toContainText('"nested"');
    await expect(bodyElement).toContainText('"key"');
    await expect(bodyElement).toContainText('"value"');
    await expect(bodyElement).toContainText('"array"');
    await expect(bodyElement).toContainText('1');
    await expect(bodyElement).toContainText('2');
    await expect(bodyElement).toContainText('3');

    // Verify no base64 content is shown (would look like eyJhIjoiYiJ9...)
    const bodyContent = await bodyElement.textContent();
    expect(bodyContent).not.toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    expect(bodyContent).toContain('{');
    expect(bodyContent).toContain('}');
  });

  test('displays response headers and body', async ({ page, request }) => {
    await page.goto('/');

    // Send a GET request
    await request.get('http://localhost:8080/api/test?param=value');

    // Wait for request to appear
    await page.waitForSelector('.request-card', { timeout: 5000 });

    // Click to expand request details
    await page.locator('.request-header').first().click();

    // Wait for content to load
    await page.waitForTimeout(500);

    // Verify Response Headers section is visible
    await expect(page.locator('.details-title').filter({ hasText: 'Response Headers' }).first()).toBeVisible();

    // Verify Response Body section is visible
    await expect(page.locator('.details-title').filter({ hasText: 'Response Body' }).first()).toBeVisible();

    // Verify response body contains expected data
    const responseBodyElement = page.locator('.details-title').filter({ hasText: 'Response Body' }).locator('..').locator('.details-content').first();
    await expect(responseBodyElement).toContainText('Request captured');
    await expect(responseBodyElement).toContainText('GET');
    await expect(responseBodyElement).toContainText('/api/test');

    // Verify response headers include content type
    const responseHeadersElement = page.locator('.details-title').filter({ hasText: 'Response Headers' }).locator('..').locator('.details-content').first();
    await expect(responseHeadersElement).toBeVisible();
  });

  test('verifies request and response section layout', async ({ page, request }) => {
    await page.goto('/');

    // Send a POST request
    await request.post('http://localhost:8080/api/layout-test', {
      headers: { 'Content-Type': 'application/json' },
      data: { key: 'value', number: 123 },
    });

    // Wait for request to appear
    await page.waitForSelector('.request-card', { timeout: 5000 });

    // Click to expand request details
    await page.locator('.request-header').first().click();

    // Wait for content to load
    await page.waitForTimeout(500);

    // Verify REQUEST section header is visible with blue line
    const requestSeparator = page.locator('.separator-request-label').first();
    await expect(requestSeparator).toBeVisible();
    await expect(requestSeparator.locator('.separator-text')).toContainText('REQUEST');

    // Verify Headers section exists
    await expect(page.locator('.details-title').filter({ hasText: 'Headers' }).first()).toBeVisible();

    // Verify Query Parameters section does not exist (no query params)
    const queryParamsSection = page.locator('.details-title').filter({ hasText: 'Query Parameters' }).first();
    await expect(queryParamsSection).not.toBeVisible();

    // Verify Body section exists
    await expect(page.locator('.details-title').filter({ hasText: 'Body (json)' }).first()).toBeVisible();

    // Verify RESPONSE section header is visible with green line
    const responseSeparator = page.locator('.separator-response-label').first();
    await expect(responseSeparator).toBeVisible();
    await expect(responseSeparator.locator('.separator-text')).toContainText('RESPONSE: 200');

    // Verify Response Headers section exists
    await expect(page.locator('.details-title').filter({ hasText: 'Response Headers' }).first()).toBeVisible();

    // Verify Response Body section exists
    await expect(page.locator('.details-title').filter({ hasText: 'Response Body' }).first()).toBeVisible();

    // Verify status code is displayed as "RESPONSE: 200" format
    const responseText = await responseSeparator.locator('.separator-text').textContent();
    expect(responseText).toBe('RESPONSE: 200');

    // Verify no status code badge exists (no more individual status code)
    const statusBadges = page.locator('.status-code');
    await expect(statusBadges).toHaveCount(0);
  });
});
