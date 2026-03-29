package handlers

import (
	"go-dummy-website/middleware"

	"github.com/labstack/echo/v4"
)

func HandleRequest(c echo.Context) error {
	requests := middleware.GetRequests()
	return c.JSON(200, requests)
}
