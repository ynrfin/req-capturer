# AGENTS.md

This file provides guidelines and commands for agentic coding assistants working on this repository.

## Build/Lint/Test Commands

### Go Server
- **Build the server**: `go build -o server .`
- **Run the server**: `go run .` (auto-reload in dev mode) or `./server`
- **Download dependencies**: `go mod download`

### Playwright Tests
- **Run all tests**: `npm run test`
- **Run a single test file**: `npx playwright test tests/request-capture.spec.ts`
- **Run a single test**: `npx playwright test -g "captures and displays external requests"`
- **Run tests in headed mode**: `npm run test:headed`
- **Run tests with UI mode**: `npm run test:ui`
- **Debug tests**: `npm run test:debug`
- **View test report**: `npm run test:report`

### Server State for Tests
The Playwright config automatically starts the Go server at `http://localhost:8080` before running tests. Tests can make requests to this endpoint.

## Code Style Guidelines

### Go Code

#### Imports
- Group 1: Standard library imports
- Group 2: Local imports (go-dummy-website/*)
- Group 3: Third-party imports
- Separate each group with a blank line

```go
import (
    "bytes"
    "encoding/json"
    "log"
    "net/http"

    "go-dummy-website/models"

    "github.com/gorilla/websocket"
    "github.com/labstack/echo/v4"
)
```

#### Package and File Naming
- Packages: lowercase, single word (handlers, middleware, models)
- Files: lowercase with underscores (request.go, websocket.go)
- Package-level constants: lowercase

#### Naming Conventions
- Exported functions/types: PascalCase (HandleWebSocket, CapturedRequest)
- Unexported functions/types: camelCase (addBroadcaster)
- Local variables: camelCase (ws, requestCh)
- Interfaces: PascalCase with "er" suffix if appropriate

#### Struct Definitions
- Use JSON tags for all exported fields
- Use snake_case in JSON tags
- Group related fields together

```go
type CapturedRequest struct {
    ID          string              `json:"id"`
    Timestamp   time.Time           `json:"timestamp"`
    Method      string              `json:"method"`
    Path        string              `json:"path"`
    Headers     map[string][]string `json:"headers"`
}
```

#### Error Handling
- Use `err` variable for errors
- Log errors with `log.Printf("context: %v", err)`
- Return errors to caller where appropriate
- Use defer for cleanup (close connections, release locks)

#### Concurrency
- Use `sync.RWMutex` for protecting shared data
- Always defer `Unlock()` after `Lock()`
- Use channel select with default for non-blocking sends
- Buffer channels appropriately

```go
storeMutex.Lock()
defer storeMutex.Unlock()
requestStore = append(requestStore, request)

select {
case ch <- request:
default:
}
```

#### HTTP Handlers
- Return `c.JSON()` or `c.String()` for responses
- Use `c.Bind()` to parse request bodies
- Validate status codes (100-599)
- Set custom headers with `c.Response().Header().Set(key, value)`

#### Middleware
- Exclude paths using `strings.HasPrefix()`
- Read request body with `io.ReadAll()`
- Restore request body for downstream handlers: `c.Request().Body = io.NopCloser(bytes.NewBuffer(bodyBytes))`

### TypeScript/Playwright Tests

#### Test Structure
```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('does something specific', async ({ page, request }) => {
    await page.goto('/');
    // Test logic
    await expect(element).toBeVisible();
  });
});
```

#### Best Practices
- Use `page.locator()` for element selection
- Use `request` fixture for making HTTP requests
- Prefer `testId` over CSS selectors when available
- Set appropriate timeouts for async operations: `{ timeout: 5000 }`
- Test descriptions should be concise and describe behavior
- Use async/await patterns consistently

#### Assertions
- `expect(element).toBeVisible()` - check visibility
- `expect(response.ok()).toBeTruthy()` - check HTTP response
- `await expect(element).toBeVisible()` - wait for visibility

### JavaScript (Frontend)

#### Code Style
- Use `const` for variables that don't need reassignment
- Use `let` for variables that need reassignment
- Use template literals for string interpolation
- Use camelCase for function names
- Attach event listeners in window load event

#### Security
- Always escape HTML with `escapeHtml()` before inserting into DOM
- Use `textContent` instead of `innerHTML` when safe
- Validate user inputs on forms

#### WebSocket
- Use exponential backoff for reconnection attempts
- Limit reconnection attempts (default: 5)
- Update connection status in UI

```javascript
const delay = baseDelay * Math.pow(2, attemptCount);
setTimeout(() => initWebSocket(), delay);
```

## Project Structure

```
go-dummy-website/
├── main.go              # Entry point, Echo server setup
├── go.mod, go.sum       # Go module dependencies
├── models/              # Data structures (CapturedRequest, ResponseConfig)
├── middleware/          # Request capture middleware
├── handlers/            # HTTP request handlers (WebSocket, Response, Request)
├── templates/          # HTML templates (index.html)
├── static/              # CSS and JavaScript files
└── tests/               # Playwright E2E tests
```

## Key Patterns

### Request Capture Flow
1. Middleware intercepts all non-excluded paths
2. Reads request body, headers, query params
3. Creates CapturedRequest struct
4. Stores in memory (max 100 requests)
5. Broadcasts to WebSocket subscribers
6. Returns JSON response

### WebSocket Flow
1. Upgrade HTTP to WebSocket
2. Add broadcaster channel to middleware
3. Send existing requests to new client
4. Listen for incoming requests on channel
5. Forward to WebSocket client

### Test Patterns
- Always await page goto
- Use page fixture for DOM interactions
- Use request fixture for backend calls
- Wait for selectors with timeout
- Use test.describe for logical grouping

## Dependencies

- Echo v4 - HTTP web framework
- Gorilla WebSocket - WebSocket implementation
- Playwright - E2E testing framework

## Notes

- Server runs on port 8080 by default
- Request capture excludes: `/ws`, `/`, `/send-response`, `/requests`, `/static/*`, `/templates/*`
- Large bodies (>1MB) may be truncated
- Store holds last 100 requests in memory
- WebSocket reconnects with exponential backoff (max 5 attempts)
