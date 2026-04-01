#!/bin/bash

# Test script for request capture server
# Tests: request headers, query params, body; response headers, body

set -e

# Default URL
DEFAULT_URL="http://localhost:8080"
URL="${1:-$DEFAULT_URL}"

echo "=========================================="
echo "Testing URL: $URL"
echo "=========================================="
echo ""

# Test 1: GET request with headers and query params
echo "Test 1: GET with headers and query params"
echo "----------------------------------------"
curl -v -X GET "$URL/test-get?param1=value1&param2=value2" \
  -H "X-Custom-Header: custom-value" \
  -H "X-Request-ID: test-001" \
  -H "User-Agent: Test-Script/1.0" \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I "$URL/test-get?param1=value1" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 2: POST request with JSON body and headers
echo "Test 2: POST with JSON body and headers"
echo "----------------------------------------"
curl -v -X POST "$URL/test-post?query=test" \
  -H "Content-Type: application/json" \
  -H "X-Custom-Header: post-value" \
  -H "X-Request-ID: test-002" \
  -d '{
  "name": "Test User",
  "email": "test@example.com",
  "age": 30,
  "active": true
}' \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-post" -H "Content-Type: application/json" -d '{"test":"data"}' 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 3: PUT request with form data
echo "Test 3: PUT with form data"
echo "----------------------------------------"
curl -v -X PUT "$URL/test-put" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "X-Request-ID: test-003" \
  -d "username=testuser&password=secret123&remember=true" \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X PUT "$URL/test-put" -d "test=data" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 4: DELETE request with custom headers
echo "Test 4: DELETE with custom headers"
echo "----------------------------------------"
curl -v -X DELETE "$URL/test-delete?id=123" \
  -H "X-Auth-Token: test-token-abc" \
  -H "X-Request-ID: test-004" \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X DELETE "$URL/test-delete?id=123" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 5: PATCH request with JSON body
echo "Test 5: PATCH with JSON body"
echo "----------------------------------------"
curl -v -X PATCH "$URL/test-patch?id=123" \
  -H "Content-Type: application/json" \
  -H "X-Patch-Header: patch-value" \
  -H "X-Request-ID: test-005" \
  -d '{
  "name": "Updated Name",
  "email": "updated@example.com"
}' \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X PATCH "$URL/test-patch" -H "Content-Type: application/json" -d '{"test":"data"}' 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 6: OPTIONS request (CORS preflight)
echo "Test 6: OPTIONS request (CORS preflight)"
echo "----------------------------------------"
curl -v -X OPTIONS "$URL/test-options" \
  -H "Origin: http://example.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -H "X-Request-ID: test-006" \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X OPTIONS "$URL/test-options" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 7: HEAD request (header-only response)
echo "Test 7: HEAD request (header-only response)"
echo "----------------------------------------"
curl -v -X HEAD "$URL/test-head" \
  -H "X-Request-ID: test-007" \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X HEAD "$URL/test-head" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 8: POST with XML
echo "Test 8: POST with XML"
echo "----------------------------------------"
curl -v -X POST "$URL/test-xml?format=xml" \
  -H "Content-Type: application/xml" \
  -H "X-Content-Type: xml" \
  -H "X-Request-ID: test-008" \
  -d @sample.xml \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-xml" -H "Content-Type: application/xml" -d @sample.xml 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 9: POST with plain text
echo "Test 9: POST with plain text"
echo "----------------------------------------"
curl -v -X POST "$URL/test-text" \
  -H "Content-Type: text/plain" \
  -H "X-Content-Type: text" \
  -H "X-Request-ID: test-009" \
  -d @sample.txt \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-text" -H "Content-Type: text/plain" -d @sample.txt 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 10: POST with HTML
echo "Test 10: POST with HTML"
echo "----------------------------------------"
curl -v -X POST "$URL/test-html" \
  -H "Content-Type: text/html" \
  -H "X-Content-Type: html" \
  -H "X-Request-ID: test-010" \
  -d @sample.html \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-html" -H "Content-Type: text/html" -d @sample.html 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 11: POST with multipart form data
echo "Test 11: POST with multipart form data"
echo "----------------------------------------"
curl -v -X POST "$URL/test-multipart" \
  -H "Content-Type: multipart/form-data; boundary=boundary123" \
  -H "X-Content-Type: multipart" \
  -H "X-Request-ID: test-011" \
  -d @sample-multipart.txt \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-multipart" -H "Content-Type: multipart/form-data; boundary=boundary123" -d @sample-multipart.txt 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""

# Test 12: POST with binary data
echo "Test 12: POST with binary data"
echo "----------------------------------------"
curl -v -X POST "$URL/test-binary" \
  -H "Content-Type: application/octet-stream" \
  -H "X-Content-Type: binary" \
  -H "X-Request-ID: test-012" \
  -d @sample.bin \
  -w "\n\nResponse Status Code: %{http_code}\n" \
  -o /tmp/response-body.json

echo ""
echo "Response Headers:"
echo "$(curl -I -X POST "$URL/test-binary" -H "Content-Type: application/octet-stream" -d @sample.bin 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
echo ""
echo "All tests completed!"
echo "Check the web UI at $URL to see captured requests"
