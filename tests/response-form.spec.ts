import { test, expect } from '@playwright/test';

test.describe('Response Form', () => {
  test.beforeEach(async ({ request }) => {
    await request.post('http://localhost:8080/clear-response');
    await request.post('http://localhost:8080/clear-requests');
  });

  test('form elements are visible', async ({ page }) => {
    await page.goto('/');

    // Check all form elements exist
    await expect(page.getByTestId('status-code-select')).toBeVisible();
    await expect(page.getByTestId('headers-section')).toBeVisible();
    await expect(page.getByTestId('add-header-btn')).toBeVisible();
    await expect(page.getByTestId('response-body')).toBeVisible();
    await expect(page.getByTestId('submit-response-btn')).toBeVisible();
  });

  test('status code dropdown has options', async ({ page }) => {
    await page.goto('/');

    const statusSelect = page.getByTestId('status-code-select');

    // Check all options exist in the dropdown
    const options = await statusSelect.locator('option').all();
    expect(options.length).toBeGreaterThan(0);

    // Verify some common status codes are present
    const optionTexts = await Promise.all(
      options.map(option => option.textContent())
    );
    expect(optionTexts).toContain('200 OK');
    expect(optionTexts).toContain('201 Created');
    expect(optionTexts).toContain('404 Not Found');
    expect(optionTexts).toContain('500 Internal Server Error');
  });

  test('adds and removes header rows', async ({ page }) => {
    await page.goto('/');

    // Add a header
    await page.getByTestId('add-header-btn').click();

    // Check header inputs appear
    const headerNameInput = page.getByPlaceholder('Header Name').first();
    await expect(headerNameInput).toBeVisible();
    await expect(page.getByPlaceholder('Header Value')).toBeVisible();

    // Fill in header
    await headerNameInput.fill('X-Custom-Header');
    await page.getByPlaceholder('Header Value').fill('test-value');

    // Remove header
    await page.getByRole('button', { name: '×' }).click();

    // Verify header row is removed
    await expect(headerNameInput).not.toBeVisible();
  });

  test('submits response form successfully', async ({ page }) => {
    await page.goto('/');

    // Fill out the form
    const statusSelect = page.getByTestId('status-code-select');
    await statusSelect.selectOption('201 Created');

    await page.getByTestId('response-body').fill('Test response message');

    // Add a header
    await page.getByTestId('add-header-btn').click();
    await page.getByPlaceholder('Header Name').fill('X-Test-Header');
    await page.getByPlaceholder('Header Value').fill('test-123');

    // Submit form and wait for response
    const [response] = await Promise.all([
      page.waitForResponse(resp => resp.url().includes('/send-response')),
      page.getByTestId('submit-response-btn').click(),
    ]);

    // Verify the API call succeeded
    expect(response.ok()).toBeTruthy();

    // Wait for UI to update
    await page.waitForTimeout(500);

    // Verify response status indicator appears
    await expect(page.getByTestId('response-status')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('response-config-dot')).toBeVisible();
    await expect(page.getByText('Active: 201')).toBeVisible();

    // Verify clear button appears
    await expect(page.getByTestId('clear-response-btn')).toBeVisible();
  });

  test('handles different status codes', async ({ page }) => {
    await page.goto('/');

    const statusCodes = ['404 Not Found', '500 Internal Server Error', '401 Unauthorized'];

    for (const code of statusCodes) {
      const statusSelect = page.getByTestId('status-code-select');
      await statusSelect.selectOption(code);

      await page.getByTestId('response-body').fill('Error response');

      await page.getByTestId('submit-response-btn').click();
      await page.waitForTimeout(500);

      // Verify response status indicator updated
      await expect(page.getByTestId('response-status')).toBeVisible();
      const statusNumber = parseInt(code.split(' ')[0]);
      await expect(page.getByText(`Active: ${statusNumber}`)).toBeVisible();
    }
  });

  test('clears response configuration', async ({ page }) => {
    await page.goto('/');

    // Set a response config
    const statusSelect = page.getByTestId('status-code-select');
    await statusSelect.selectOption('201 Created');
    await page.getByTestId('response-body').fill('Test message');
    await page.getByTestId('submit-response-btn').click();

    // Verify config is active
    await expect(page.getByTestId('response-status')).toBeVisible();
    await expect(page.getByTestId('clear-response-btn')).toBeVisible();

    // Clear the config
    await page.getByTestId('clear-response-btn').click();

    // Verify config is cleared
    await expect(page.getByTestId('response-status')).not.toBeVisible();
    await expect(page.getByTestId('clear-response-btn')).not.toBeVisible();
  });

  test('active response config is used for incoming requests', async ({ page, request }) => {
    await page.goto('/');

    // Set a custom response config
    const statusSelect = page.getByTestId('status-code-select');
    await statusSelect.selectOption('404 Not Found');
    await page.getByTestId('response-body').fill('Custom error message');
    await page.getByTestId('submit-response-btn').click();

    // Wait for config to be saved
    await expect(page.getByTestId('response-status')).toBeVisible();

    // Make a request to the server
    const response = await request.get('http://localhost:8080/api/test');

    // Verify the custom response was used
    expect(response.status()).toBe(404);
    const body = await response.text();
    expect(body).toBe('Custom error message');

    // Clear the config
    await page.getByTestId('clear-response-btn').click();

    // Make another request
    const response2 = await request.get('http://localhost:8080/api/test2');

    // Verify default response is returned
    expect(response2.status()).toBe(200);
  });
});
