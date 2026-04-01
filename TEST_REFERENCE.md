# Test Reference Guide

This guide explains what each test in the test suite does and what to expect.

> **Note:** Test numbers are not shown in the UI badges anymore. Tests are identified by their path, content type, method, and unique request ID.

## Test Details

### Test 1: GET with Headers and Query Params
- **Purpose:** Test basic GET request with custom headers and query parameters
- **Path:** `/test-get`
- **Method:** GET
- **Content-Type:** N/A
- **What's Tested:**
  - Query parameters: `param1=value1&param2=value2`
  - Custom headers: `X-Custom-Header`, `X-Request-ID`, `User-Agent`
  - GET request handling

### Test 2: POST with JSON Body
- **Purpose:** Test POST request with JSON payload
- **Path:** `/test-post`
- **Method:** POST
- **Content-Type:** `application/json`
- **What's Tested:**
  - JSON body parsing and display
  - Custom headers: `X-Custom-Header`, `X-Request-ID`
  - POST request with body

### Test 3: PUT with Form Data
- **Purpose:** Test PUT request with URL-encoded form data
- **Path:** `/test-put`
- **Method:** PUT
- **Content-Type:** `application/x-www-form-urlencoded`
- **What's Tested:**
  - Form data parsing
  - PUT request handling
  - Custom headers: `X-Request-ID`

### Test 4: DELETE with Custom Headers
- **Purpose:** Test DELETE request with authentication-style headers
- **Path:** `/test-delete`
- **Method:** DELETE
- **Content-Type:** N/A
- **What's Tested:**
  - DELETE request handling
  - Query params: `id=123`
  - Auth token header: `X-Auth-Token`

### Test 5: PATCH with JSON
- **Purpose:** Test PATCH request for partial updates
- **Path:** `/test-patch`
- **Method:** PATCH
- **Content-Type:** `application/json`
- **What's Tested:**
  - PATCH method support
  - Partial update JSON body
  - Custom headers: `X-Patch-Header`, `X-Request-ID`

### Test 6: OPTIONS (CORS Preflight)
- **Purpose:** Test CORS preflight request
- **Path:** `/test-options`
- **Method:** OPTIONS
- **Content-Type:** N/A
- **What's Tested:**
  - OPTIONS request handling
  - CORS headers
  - Headers: `Origin`, `Access-Control-Request-Method`

### Test 7: HEAD Request
- **Purpose:** Test HEAD request (header-only response)
- **Path:** `/test-head`
- **Method:** HEAD
- **Content-Type:** N/A
- **What's Tested:**
  - HEAD request handling
  - Response without body
  - Header-only responses

### Test 8: POST with XML
- **Purpose:** Test XML content type parsing
- **Path:** `/test-xml`
- **Method:** POST
- **Content-Type:** `application/xml`
- **What's Tested:**
  - XML parsing and display
  - Nested XML elements
  - Custom headers: `X-Content-Type`, `X-Request-ID`

### Test 9: POST with Plain Text
- **Purpose:** Test plain text with unicode and special characters
- **Path:** `/test-text`
- **Method:** POST
- **Content-Type:** `text/plain`
- **What's Tested:**
  - Unicode character handling (你好世界 🌍)
  - Special characters (!@#$%^&*())
  - Multi-line text
  - HTML entities encoding

### Test 10: POST with HTML
- **Purpose:** Test HTML form content
- **Path:** `/test-html`
- **Method:** POST
- **Content-Type:** `text/html`
- **What's Tested:**
  - HTML parsing and display
  - HTML form structure
  - Custom headers: `X-Content-Type`, `X-Request-ID`

### Test 11: POST with Multipart Form Data
- **Purpose:** Test multipart form data (simulated file upload)
- **Path:** `/test-multipart`
- **Method:** POST
- **Content-Type:** `multipart/form-data; boundary=boundary123`
- **What's Tested:**
  - Multipart boundary parsing
  - Form fields with file simulation
  - Content-Disposition headers
  - Custom headers: `X-Content-Type`, `X-Request-ID`

### Test 12: POST with Binary Data
- **Purpose:** Test binary file handling
- **Path:** `/test-binary`
- **Method:** POST
- **Content-Type:** `application/octet-stream`
- **What's Tested:**
  - Binary data parsing
  - Large file handling (100KB)
  - Truncation at 1MB limit
  - Custom headers: `X-Content-Type`, `X-Request-ID`

## Method Color Coding

- **GET** → Blue (`#1976d2`)
- **POST** → Green (`#388e3c`)
- **PUT** → Orange (`#f57c00`)
- **DELETE** → Red (`#d32f2f`)
- **PATCH** → Purple (`#7b1fa2`)
- **HEAD** → Cyan (`#0097a7`)
- **OPTIONS** → Pink (`#c2185b`)

## Content Type Badges

- `application/json` → Purple badge
- `application/xml` → Purple badge
- `text/plain` → Purple badge
- `text/html` → Purple badge
- `application/x-www-form-urlencoded` → Purple badge
- `multipart/form-data` → Purple badge
- `application/octet-stream` → Purple badge

## What to Verify

After running all tests, check that:
1. ✅ All 12 requests appear in the UI
2. ✅ Each request has a unique test label (Test 1 - Test 12)
3. ✅ Content type badges are shown
4. ✅ Request IDs are unique and visible
5. ✅ Timestamps show date and time
6. ✅ Request details expand/collapse correctly
7. ✅ Bodies display correctly for all content types
8. ✅ Unicode characters show properly (Test 9)
9. ✅ Binary data is handled (Test 12)

## Quick Reference

| Test # | Method | Content Type | Purpose |
|---------|---------|--------------|----------|
| 1 | GET | N/A | Basic GET with headers & query params |
| 2 | POST | JSON | POST with JSON body |
| 3 | PUT | Form Data | PUT with URL-encoded form data |
| 4 | DELETE | N/A | DELETE with auth headers |
| 5 | PATCH | JSON | Partial update |
| 6 | OPTIONS | N/A | CORS preflight |
| 7 | HEAD | N/A | Header-only response |
| 8 | POST | XML | XML parsing |
| 9 | POST | Text | Unicode & special chars |
| 10 | POST | HTML | HTML form content |
| 11 | POST | Multipart | File upload simulation |
| 12 | POST | Binary | Binary file handling |
