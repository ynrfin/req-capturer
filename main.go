package main

import (
	echomiddleware "github.com/labstack/echo/v4/middleware"
	"go-dummy-website/handlers"
	"go-dummy-website/middleware"

	"github.com/labstack/echo/v4"
)

func main() {
	e := echo.New()
	e.Use(echomiddleware.CORS())
	e.Use(echomiddleware.Logger())
	e.Use(echomiddleware.Recover())

	e.GET("/", func(c echo.Context) error {
		return c.File("templates/index.html")
	})

	e.GET("/ws", handlers.HandleWebSocket)
	e.POST("/send-response", handlers.HandleSaveResponse)
	e.GET("/response-config", handlers.HandleGetResponseConfig)
	e.POST("/clear-response", handlers.HandleClearResponse)
	e.GET("/requests", handlers.HandleRequest)
	e.POST("/clear-requests", handlers.HandleClearRequests)
	e.Static("/static", "static")
	e.Pre(middleware.CaptureMiddleware)

	e.Logger.Fatal(e.Start(":8080"))
}
