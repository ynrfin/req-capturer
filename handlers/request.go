package handlers

import (
	"go-dummy-website/middleware"

	"github.com/labstack/echo/v4"
)

func HandleRequest(c echo.Context) error {
	requests := middleware.GetRequests()
	return c.JSON(200, requests)
}

func HandleClearRequests(c echo.Context) error {
	middleware.ClearRequests()
	return c.JSON(200, map[string]string{"message": "Requests cleared"})
}
