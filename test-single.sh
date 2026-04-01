#!/bin/bash

# Simple single-request test script
# Usage: ./test-single.sh <URL> <METHOD> [QUERY_PARAMS] [BODY_FILE]

set -e

URL="${1:-http://localhost:8080/test}"
METHOD="${2:-GET}"
QUERY_PARAMS="${3:-}"
BODY_FILE="${4:-}"

# Build full URL
FULL_URL="$URL"
if [ -n "$QUERY_PARAMS" ]; then
  FULL_URL="$URL?$QUERY_PARAMS"
fi

echo "=========================================="
echo "Method: $METHOD"
echo "URL: $FULL_URL"
echo "=========================================="
echo ""

# Make request
if [ -z "$BODY_FILE" ] && [ "$METHOD" = "GET" ]; then
  curl -v -X GET "$FULL_URL" \
    -H "X-Custom-Header: custom-value" \
    -H "X-Request-ID: $(date +%s)" \
    -H "User-Agent: Test-Script/1.0" \
    -w "\n\nResponse Status: %{http_code}\n" \
    -o /tmp/response-body.json
elif [ -f "$BODY_FILE" ]; then
  CONTENT_TYPE="application/json"
  if [[ "$BODY_FILE" == *.xml ]]; then
    CONTENT_TYPE="application/xml"
  elif [[ "$BODY_FILE" == *.txt ]]; then
    CONTENT_TYPE="text/plain"
  elif [[ "$BODY_FILE" == *.html ]]; then
    CONTENT_TYPE="text/html"
  elif [[ "$BODY_FILE" == *.multipart ]]; then
    CONTENT_TYPE="multipart/form-data; boundary=boundary123"
  elif [[ "$BODY_FILE" == *.bin ]]; then
    CONTENT_TYPE="application/octet-stream"
  fi

  curl -v -X "$METHOD" "$FULL_URL" \
    -H "Content-Type: $CONTENT_TYPE" \
    -H "X-Custom-Header: custom-value" \
    -H "X-Request-ID: $(date +%s)" \
    -d @"$BODY_FILE" \
    -w "\n\nResponse Status: %{http_code}\n" \
    -o /tmp/response-body.json
fi

echo ""
echo "Response Headers:"
echo "$(curl -I -X "$METHOD" "$URL" 2>/dev/null | grep -v "^HTTP/")"

echo ""
echo "Response Body:"
cat /tmp/response-body.json

echo ""
echo "=========================================="
