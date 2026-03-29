package handlers

import (
	"log"
	"net/http"

	"go-dummy-website/middleware"
	"go-dummy-website/models"

	"github.com/gorilla/websocket"
	"github.com/labstack/echo/v4"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
}

func HandleWebSocket(c echo.Context) error {
	ws, err := upgrader.Upgrade(c.Response(), c.Request(), nil)
	if err != nil {
		log.Printf("WebSocket upgrade error: %v", err)
		return err
	}
	defer ws.Close()

	requestCh := make(chan models.CapturedRequest, 100)
	middleware.AddBroadcaster(requestCh)
	defer middleware.RemoveBroadcaster(requestCh)

	for _, req := range middleware.GetRequests() {
		if err := ws.WriteJSON(req); err != nil {
			log.Printf("WebSocket write error: %v", err)
			return err
		}
	}

	done := make(chan struct{})
	go func() {
		defer close(done)
		for {
			_, _, err := ws.ReadMessage()
			if err != nil {
				break
			}
		}
	}()

	for {
		select {
		case req := <-requestCh:
			if err := ws.WriteJSON(req); err != nil {
				log.Printf("WebSocket write error: %v", err)
				return nil
			}
		case <-done:
			return nil
		}
	}
}
