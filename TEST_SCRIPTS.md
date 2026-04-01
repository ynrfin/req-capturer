# Request Testing Scripts

Two scripts for testing HTTP request capture server with comprehensive coverage of HTTP methods and content types.

## Scripts

### 1. test-request.sh
Runs 12 test requests to verify request and response capture across different HTTP methods and content types.

**Usage:**
```bash
./test-request.sh [URL]
```

**Default URL:** `http://localhost:8080`

**What it tests:**

#### HTTP Methods:
- **Test 1**: GET with headers and query params
- **Test 2**: POST with JSON body and headers
- **Test 3**: PUT with form data
- **Test 4**: DELETE with custom headers
- **Test 5**: PATCH with JSON body (partial update)
- **Test 6**: OPTIONS request (CORS preflight)
- **Test 7**: HEAD request (header-only response)

#### Content Types:
- **Test 8**: POST with XML (`sample.xml`)
- **Test 9**: POST with plain text (`sample.txt`) - includes unicode & special chars
- **Test 10**: POST with HTML (`sample.html`)
- **Test 11**: POST with multipart/form-data (`sample-multipart.txt`)
- **Test 12**: POST with binary data (`sample.bin`)

**Example:**
```bash
./test-request.sh http://localhost:8080
```

**Default URL:** `http://localhost:8080`

**What it tests:**
- Test 1: GET with headers and query params
- Test 2: POST with JSON body and headers
- Test 3: PUT with form data
- Test 4: DELETE with custom headers

**Example:**
```bash
./test-request.sh http://localhost:8080
```

### 2. test-single.sh
Makes a single HTTP request with custom method, query params, and body.

**Usage:**
```bash
./test-single.sh <URL> <METHOD> [QUERY_PARAMS] [BODY_FILE]
```

**Parameters:**
- URL: Target URL (default: `http://localhost:8080/test`)
- METHOD: HTTP method (GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD, etc.)
- QUERY_PARAMS: Optional query string (e.g., `param1=value1&param2=value2`)
- BODY_FILE: Optional path to file with request body (for POST/PUT/PATCH)

**Supported Content Types (auto-detected from file extension):**
- `.json` → `application/json`
- `.xml` → `application/xml`
- `.txt` → `text/plain`
- `.html` → `text/html`
- `.multipart` → `multipart/form-data`
- `.bin` → `application/octet-stream`

**Examples:**

Simple GET with query params:
```bash
./test-single.sh http://localhost:8080/test GET "id=123&name=test"
```

POST with JSON body:
```bash
./test-single.sh http://localhost:8080/api/users POST "" sample-body.json
```

PATCH with XML:
```bash
./test-single.sh http://localhost:8080/api/users/123 PATCH "" sample.xml
```

PUT with form data (create file first):
```bash
echo "username=test&password=secret" > form-data.txt
./test-single.sh http://localhost:8080/api/update PUT "" form-data.txt
```

POST with multipart form data:
```bash
./test-single.sh http://localhost:8080/upload POST "" sample-multipart.txt
```

POST with binary data:
```bash
./test-single.sh http://localhost:8080/binary POST "" sample.bin
```

## Sample Files

The following sample files are provided for testing different content types:

- **sample-body.json** - JSON with nested objects and arrays
- **sample.xml** - XML with nested elements and attributes
- **sample.txt** - Plain text with unicode, emojis, and special characters
- **sample.html** - HTML form with various input types
- **sample-multipart.txt** - Multipart form data with text fields and simulated file
- **sample.bin** - 100KB binary file

## What Gets Captured

Each test captures:
- **Request Headers:** X-Custom-Header, Content-Type, X-Request-ID, User-Agent, and more
- **Query Parameters:** Parameters in URL string
- **Request Body:** JSON, XML, plain text, HTML, form data, or binary data
- **Response Headers:** Headers from server response
- **Response Body:** Content from server response
- **HTTP Method:** GET, POST, PUT, DELETE, PATCH, OPTIONS, HEAD
- **Status Code:** HTTP response status code

## Test Coverage

### HTTP Methods Tested:
- ✅ GET
- ✅ POST
- ✅ PUT
- ✅ DELETE
- ✅ PATCH
- ✅ OPTIONS
- ✅ HEAD

### Content Types Tested:
- ✅ application/json
- ✅ application/xml
- ✅ text/plain
- ✅ text/html
- ✅ application/x-www-form-urlencoded
- ✅ multipart/form-data
- ✅ application/octet-stream

## Viewing Results

After running scripts, open the web UI:
1. Go to `http://localhost:8080`
2. View captured requests in the web interface
3. Check that all 12 requests are displayed correctly with:
   - Headers shown in request section
   - Query parameters parsed and displayed
   - Body content visible for all content types
   - Response headers and body shown correctly

## Tips

- Run tests when the server is already running (`./server` or `go run .`)
- Use test-single.sh for quick single-request testing
- Run test-request.sh to test all scenarios at once
- Check the web UI to verify all data is captured correctly
- Binary files are truncated at 1MB by the server

## Future Enhancements

See the plan file at `.opencode/plans/content-types-tests.md` for planned enhancements including:
- Additional content types (CSV, YAML, GraphQL)
- Authentication scenarios (Basic Auth, Bearer tokens)
- Response testing (various status codes, redirects)
- Large file testing
- Automation features (loop mode, parallel requests)
- Validation and reporting
