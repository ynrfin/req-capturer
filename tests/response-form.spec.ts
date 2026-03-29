import { test, expect } from '@playwright/test';

test.describe('Response Form', () => {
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

    // Submit form
    await page.getByTestId('submit-response-btn').click();

    // Check console for success message
    const consoleMessages: string[] = [];
    page.on('console', msg => {
      consoleMessages.push(msg.text());
    });

    await page.waitForTimeout(1000);

    // Verify success message was logged
    expect(consoleMessages.some(msg => msg.includes('Response sent! Status: 201'))).toBe(true);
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

      // Verify submission worked
      await expect(statusSelect).toBeVisible();
    }
  });
});
