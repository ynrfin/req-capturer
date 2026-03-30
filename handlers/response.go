package handlers

import (
	"go-dummy-website/middleware"
	"go-dummy-website/models"
	"net/http"

	"github.com/labstack/echo/v4"
)

func HandleSaveResponse(c echo.Context) error {
	var config models.ResponseConfig
	if err := c.Bind(&config); err != nil {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"error": "Invalid request body",
		})
	}

	if config.StatusCode < 100 || config.StatusCode >= 600 {
		return c.JSON(http.StatusBadRequest, map[string]string{
			"error": "Invalid status code",
		})
	}

	middleware.SetResponseConfig(config)
	return c.JSON(http.StatusOK, map[string]string{
		"message": "Response configuration saved",
	})
}

func HandleClearResponse(c echo.Context) error {
	middleware.ClearResponseConfig()
	return c.JSON(http.StatusOK, map[string]string{
		"message": "Response configuration cleared",
	})
}

func HandleGetResponseConfig(c echo.Context) error {
	config := middleware.GetResponseConfig()
	if config == nil {
		return c.JSON(http.StatusOK, map[string]interface{}{
			"active": false,
		})
	}
	return c.JSON(http.StatusOK, map[string]interface{}{
		"active":     true,
		"statusCode": config.StatusCode,
		"headers":    config.Headers,
		"body":       config.Body,
	})
}
