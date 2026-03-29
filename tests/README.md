# Playwright Tests for HTTP Request Capture Server

This project uses Playwright for end-to-end testing of the HTTP Request Capture Server UI.

## Setup

Install dependencies (if not already installed):
```bash
npm install
```

## Running Tests

### Run all tests
```bash
npm run test
```

### Run tests in headed mode (visible browser)
```bash
npm run test:headed
```

### Run tests with UI mode (interactive)
```bash
npm run test:ui
```

### Run tests in debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run test:report
```

## Test Structure

- `tests/websocket.spec.ts` - Tests WebSocket connection and page load
- `tests/how-to.spec.ts` - Tests How To documentation section
- `tests/response-form.spec.ts` - Tests response form functionality
- `tests/request-capture.spec.ts` - Tests request capture and display

## What's Tested

1. **WebSocket Connection**
   - Page loads successfully
   - WebSocket connects and status updates
   - Empty state displays correctly

2. **How To Section**
   - Toggle button works
   - Content shows/hides on toggle
   - Documentation displays properly

3. **Response Form**
   - All form elements visible
   - Status code selection works
   - Adding/removing headers works
   - Form submission logs to console

4. **Request Capture**
   - External requests appear in UI
   - Request details expand on click
   - Multiple HTTP methods supported
   - Query parameters captured
   - Clear All button works

## Notes

- Tests automatically start the Go server via `webServer` config
- Server runs on `http://localhost:8080`
- Tests are isolated and run in parallel
- Screenshots and traces available on failure
