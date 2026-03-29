package handlers

import (
	"net/http"

	"go-dummy-website/models"

	"github.com/labstack/echo/v4"
)

func HandleResponse(c echo.Context) error {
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

	for key, value := range config.Headers {
		c.Response().Header().Set(key, value)
	}

	c.Response().Status = config.StatusCode
	return c.String(config.StatusCode, config.Body)
}
