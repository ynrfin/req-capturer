# HTTP Request Capture Server

A Golang web server that captures incoming HTTP requests in real-time and provides a web interface to view captured request details (body, headers, query parameters) and send custom responses.

## Features

- Real-time request capture via WebSocket
- View detailed request information:
  - HTTP method
  - Request path
  - Headers (including multi-value headers)
  - Query parameters
  - Request body (JSON, form data, text, etc.)
- Send custom responses with:
  - Configurable status codes
  - Custom headers
  - Custom body content
- Responsive web interface with live updates
- Stores last 100 requests in memory

## Prerequisites

- Go 1.16 or higher
- A modern web browser

## Installation

1. Clone or navigate to the project directory:
```bash
cd /Users/macbookpro/Personal/projects/go-dummy-website
```

2. Install dependencies:
```bash
go mod download
```

3. Build the server:
```bash
go build -o server .
```

## Running the Server

Start the server:
```bash
./server
```

The server will start on `http://localhost:8080`

## Usage

### Viewing the Web Interface

Open your browser and navigate to:
```
http://localhost:8080
```

The interface shows:
- **Left panel**: Real-time log of captured requests
- **Right panel**: Form to send custom responses

### Capturing Requests

Send HTTP requests to any endpoint on the server (except `/ws`, `/`, `/send-response`, `/requests`, and `/static/*`). Example:

```bash
# GET request with query parameters
curl 'http://localhost:8080/api/users?id=123&name=test'

# POST request with JSON body
curl -X POST http://localhost:8080/api/test \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello World"}'

# POST request with form data
curl -X POST http://localhost:8080/submit \
  -d 'username=john&email=john@example.com'
```

The requests will appear in the web interface in real-time. Click on a request card to expand and view:
- Headers
- Query parameters
- Request body

### Sending Custom Responses

Use the form on the right panel to configure and send a custom response:

1. **Status Code**: Select from common HTTP status codes (200, 201, 204, 400, 401, 403, 404, 500, 502, 503)
2. **Headers**: Add custom headers by clicking "+ Add Header"
3. **Response Body**: Enter the response content (supports plain text, JSON, etc.)

Click "Send Response" to test your configured response.

Alternatively, send a POST request to `/send-response`:

```bash
curl -X POST http://localhost:8080/send-response \
  -H "Content-Type: application/json" \
  -d '{
    "statusCode": 201,
    "headers": {
      "X-Custom-Header": "test123",
      "Content-Type": "application/json"
    },
    "body": "{\"message\":\"Resource created\"}"
  }'
```

## Project Structure

```
go-dummy-website/
├── main.go                 # Entry point with Echo server setup
├── go.mod, go.sum          # Go module files
├── models/request.go       # Data structures for requests/responses
├── middleware/capture.go   # Middleware to capture HTTP requests
├── handlers/
│   ├── websocket.go        # WebSocket handler for real-time updates
│   ├── request.go          # Request handler
│   └── response.go         # Custom response handler
├── templates/
│   └── index.html          # Main UI page
└── static/
    ├── css/style.css       # Styling for the interface
    └── js/app.js           # Frontend JavaScript
```

## API Endpoints

### Public Endpoints

- `GET /` - Web interface
- `GET /ws` - WebSocket endpoint for real-time updates
- `GET /requests` - Get all captured requests (JSON)
- `POST /send-response` - Send a custom response

### Capture Endpoints

Any other endpoint will capture the request and return the request details in JSON format:

```json
{
  "message": "Request captured",
  "method": "POST",
  "path": "/api/test",
  "headers": {
    "Content-Type": ["application/json"]
  },
  "queryParams": {},
  "body": {"message": "Hello"}
}
```

## Dependencies

- [Echo](https://echo.labstack.com/) - High performance web framework
- [Gorilla WebSocket](https://github.com/gorilla/websocket) - WebSocket implementation

## Development

Run in development mode with auto-reload:
```bash
go run .
```

Build and run:
```bash
go build -o server . && ./server
```

## Notes

- Request capture excludes: `/ws`, `/`, `/send-response`, `/requests`, and `/static/*` paths
- The server stores the last 100 requests in memory
- WebSocket connection automatically reconnects on disconnect (up to 5 attempts)
- Large request bodies (over 1MB) may be truncated
- The server runs on port 8080 by default

## License

This project is open source and available for educational purposes.
