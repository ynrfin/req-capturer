package middleware

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"strings"
	"sync"
	"time"

	"go-dummy-website/models"

	"github.com/labstack/echo/v4"
)

var (
	requestStore         []models.CapturedRequest
	storeMutex           sync.RWMutex
	broadcasters         []chan<- models.CapturedRequest
	broadcastersMutex    sync.RWMutex
	activeResponseConfig *models.ResponseConfig
	responseConfigMutex  sync.RWMutex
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

func SetResponseConfig(config models.ResponseConfig) {
	responseConfigMutex.Lock()
	defer responseConfigMutex.Unlock()
	activeResponseConfig = &config
}

func GetResponseConfig() *models.ResponseConfig {
	responseConfigMutex.RLock()
	defer responseConfigMutex.RUnlock()
	return activeResponseConfig
}

func ClearResponseConfig() {
	responseConfigMutex.Lock()
	defer responseConfigMutex.Unlock()
	activeResponseConfig = nil
}

func ClearRequests() {
	storeMutex.Lock()
	defer storeMutex.Unlock()
	requestStore = []models.CapturedRequest{}
}

func CaptureMiddleware(next echo.HandlerFunc) echo.HandlerFunc {
	return func(c echo.Context) error {
		if c.Request().URL.Path == "/ws" || c.Request().URL.Path == "/" || c.Request().URL.Path == "/send-response" || c.Request().URL.Path == "/response-config" || c.Request().URL.Path == "/clear-response" || c.Request().URL.Path == "/requests" || c.Request().URL.Path == "/clear-requests" || strings.HasPrefix(c.Request().URL.Path, "/static/") || strings.HasPrefix(c.Request().URL.Path, "/templates/") {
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
			Body:        string(bodyBytes),
			BodyType:    bodyType,
		}

		log.Printf("[CAPTURE] %s %s", request.Method, request.Path)
		log.Printf("Headers:")
		for key, values := range request.Headers {
			for _, value := range values {
				log.Printf("  %s: %s", key, value)
			}
		}
		if len(request.Body) > 0 {
			bodyStr := request.Body
			if len(bodyStr) > 200 {
				bodyStr = bodyStr[:200] + "... (truncated)"
			}
			log.Printf("Body (%s): %s", request.BodyType, bodyStr)
		}

		var responseBody interface{}
		var responseStatusCode int
		var responseHeaders map[string][]string

		if len(bodyBytes) > 0 && bodyType == "json" {
			if err := json.Unmarshal(bodyBytes, &responseBody); err != nil {
				responseBody = string(bodyBytes)
			}
		} else {
			responseBody = string(bodyBytes)
		}

		responseConfigMutex.RLock()
		config := activeResponseConfig
		responseConfigMutex.RUnlock()

		if config != nil {
			responseStatusCode = config.StatusCode
			responseHeaders = make(map[string][]string)
			for key, value := range config.Headers {
				c.Response().Header().Set(key, value)
				responseHeaders[key] = []string{value}
			}
			c.Response().Status = config.StatusCode

			request.Response = &models.ResponseData{
				StatusCode: responseStatusCode,
				Headers:    responseHeaders,
				Body:       config.Body,
			}

			storeRequestAndBroadcast(request)

			return c.String(config.StatusCode, config.Body)
		}

		responseStatusCode = http.StatusOK
		c.Response().Header().Set(echo.HeaderContentType, echo.MIMEApplicationJSONCharsetUTF8)
		responseHeaders = make(map[string][]string)
		for key, values := range c.Response().Header() {
			responseHeaders[key] = values
		}

		responseJSON, _ := json.Marshal(map[string]interface{}{
			"message":     "Request captured",
			"method":      request.Method,
			"path":        request.Path,
			"headers":     request.Headers,
			"queryParams": request.QueryParams,
			"body":        responseBody,
		})

		request.Response = &models.ResponseData{
			StatusCode: responseStatusCode,
			Headers:    responseHeaders,
			Body:       string(responseJSON),
		}

		storeRequestAndBroadcast(request)

		return c.JSONBlob(http.StatusOK, responseJSON)
	}
}

func storeRequestAndBroadcast(request models.CapturedRequest) {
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
}
