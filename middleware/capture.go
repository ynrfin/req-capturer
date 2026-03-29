package middleware

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"

	"go-dummy-website/models"

	"github.com/labstack/echo/v4"
)

var (
	requestStore      []models.CapturedRequest
	storeMutex        sync.RWMutex
	broadcasters      []chan<- models.CapturedRequest
	broadcastersMutex sync.RWMutex
)

func AddBroadcaster(ch chan<- models.CapturedRequest) {
	broadcastersMutex.Lock()
	defer broadcastersMutex.Unlock()
	broadcasters = append(broadcasters, ch)
}

func RemoveBroadcaster(ch chan<- models.CapturedRequest) {
	broadcastersMutex.Lock()
	defer broadcastersMutex.Unlock()
	for i, b := range broadcasters {
		if b == ch {
			broadcasters = append(broadcasters[:i], broadcasters[i+1:]...)
			break
		}
	}
}

func GetRequests() []models.CapturedRequest {
	storeMutex.RLock()
	defer storeMutex.RUnlock()
	return requestStore
}

func CaptureMiddleware(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		if c.Request().URL.Path == "/ws" || c.Request().URL.Path == "/" || c.Request().URL.Path == "/send-response" || strings.HasPrefix(c.Request().URL.Path, "/static/") || strings.HasPrefix(c.Request().URL.Path, "/templates/") {
			return next(c)
		}

		bodyBytes, _ := io.ReadAll(c.Request().Body)
		c.Request().Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

		headers := make(map[string][]string)
		for key, values := range c.Request().Header {
			headers[key] = values
		}

		queryParams := make(map[string][]string)
		for key, values := range c.Request().URL.Query() {
			queryParams[key] = values
		}

		var bodyType string
		contentType := c.Request().Header.Get("Content-Type")
		if strings.HasPrefix(contentType, "application/json") {
			bodyType = "json"
		} else if strings.HasPrefix(contentType, "application/x-www-form-urlencoded") {
			bodyType = "form"
		} else if strings.HasPrefix(contentType, "multipart/form-data") {
			bodyType = "multipart"
		} else if contentType == "" || strings.HasPrefix(contentType, "text/") {
			bodyType = "text"
		} else {
			bodyType = "unknown"
		}

		request := models.CapturedRequest{
			ID:          fmt.Sprintf("%d", time.Now().UnixNano()),
			Timestamp:   time.Now(),
			Method:      c.Request().Method,
			Path:        c.Request().URL.Path,
			Headers:     headers,
			QueryParams: queryParams,
			Body:        bodyBytes,
			BodyType:    bodyType,
		}

		storeMutex.Lock()
		if len(requestStore) >= 100 {
			requestStore = requestStore[1:]
		}
		requestStore = append(requestStore, request)
		storeMutex.Unlock()

		broadcastersMutex.RLock()
		for _, ch := range broadcasters {
			select {
			case ch <- request:
			default:
			}
		}
		broadcastersMutex.RUnlock()

		var responseBody interface{}
		if len(bodyBytes) > 0 && bodyType == "json" {
			if err := json.Unmarshal(bodyBytes, &responseBody); err != nil {
				responseBody = string(bodyBytes)
			}
		} else {
			responseBody = string(bodyBytes)
		}

		return c.JSON(http.StatusOK, map[string]interface{}{
			"message":     "Request captured",
			"method":      request.Method,
			"path":        request.Path,
			"headers":     request.Headers,
			"queryParams": request.QueryParams,
			"body":        responseBody,
		})
	}
}
