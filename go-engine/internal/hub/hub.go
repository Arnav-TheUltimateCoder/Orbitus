package hub

import (
	"context"
	"encoding/json"
	"log"
	"sync"
	"time"

	"github.com/gorilla/websocket"
	"orbitus/telemetry/internal/db"
	"orbitus/telemetry/internal/models"
)

// Hub maintains the set of active clients and broadcasts messages to routes.
type Hub struct {
	// Registered parent clients subscribed to specific routes (RouteID -> Clients)
	Subscribers map[string]map[*Client]bool
	
	// Buffer for batching DB inserts
	TelemetryBuffer []models.TelemetryUpdate
	
	broadcast  chan models.TelemetryUpdate
	register   chan *Client
	unregister chan *Client
	mu         sync.Mutex
}

type Client struct {
	Hub      *Hub
	Conn     *websocket.Conn
	RouteID  string
	AuthID   string
	SchoolID string
	IsDriver bool
	Send     chan []byte
}

func NewHub() *Hub {
	return &Hub{
		Subscribers:     make(map[string]map[*Client]bool),
		TelemetryBuffer: make([]models.TelemetryUpdate, 0, 1000),
		broadcast:       make(chan models.TelemetryUpdate),
		register:        make(chan *Client),
		unregister:      make(chan *Client),
	}
}

func (h *Hub) Run() {
	ticker := time.NewTicker(10 * time.Second) // Flush to DB every 10 seconds
	defer ticker.Stop()

	for {
		select {
		case client := <-h.register:
			h.mu.Lock()
			if _, ok := h.Subscribers[client.RouteID]; !ok {
				h.Subscribers[client.RouteID] = make(map[*Client]bool)
			}
			h.Subscribers[client.RouteID][client] = true
			h.mu.Unlock()

		case client := <-h.unregister:
			h.mu.Lock()
			if connections, ok := h.Subscribers[client.RouteID]; ok {
				if _, ok := connections[client]; ok {
					delete(connections, client)
					close(client.Send)
					if len(connections) == 0 {
						delete(h.Subscribers, client.RouteID)
					}
				}
			}
			h.mu.Unlock()

		case message := <-h.broadcast:
			// 1. Buffer for DB batching
			h.mu.Lock()
			h.TelemetryBuffer = append(h.TelemetryBuffer, message)
			
			// 2. Broadcast to connected parents
			msgBytes, _ := json.Marshal(message)
			if connections, ok := h.Subscribers[message.RouteID]; ok {
				for client := range connections {
					if !client.IsDriver {
						select {
						case client.Send <- msgBytes:
						default:
							close(client.Send)
							delete(connections, client)
						}
					}
				}
			}
			h.mu.Unlock()

		case <-ticker.C:
			// Flush buffer to PostgreSQL
			h.mu.Lock()
			batch := h.TelemetryBuffer
			h.TelemetryBuffer = make([]models.TelemetryUpdate, 0, 1000)
			h.mu.Unlock()

			if len(batch) > 0 {
				go func(records []models.TelemetryUpdate) {
					err := db.BatchInsertTelemetry(context.Background(), records)
					if err != nil {
						log.Printf("Error batch inserting telemetry: %v", err)
					}
				}(batch)
			}
		}
	}
}

func (c *Client) ReadPump() {
	defer func() {
		c.Hub.unregister <- c
		c.Conn.Close()
	}()
	c.Conn.SetReadLimit(512)
	c.Conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	c.Conn.SetPongHandler(func(string) error { c.Conn.SetReadDeadline(time.Now().Add(60 * time.Second)); return nil })

	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("error: %v", err)
			}
			break
		}

		if c.IsDriver {
			var update models.TelemetryUpdate
			if err := json.Unmarshal(message, &update); err == nil {
				// Enforce the driver's assigned route
				update.RouteID = c.RouteID
				update.Timestamp = time.Now()
				c.Hub.broadcast <- update
			}
		}
	}
}

func (c *Client) WritePump() {
	ticker := time.NewTicker(50 * time.Second)
	defer func() {
		ticker.Stop()
		c.Conn.Close()
	}()
	for {
		select {
		case message, ok := <-c.Send:
			c.Conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if !ok {
				c.Conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}

			w, err := c.Conn.NextWriter(websocket.TextMessage)
			if err != nil {
				return
			}
			w.Write(message)

			if err := w.Close(); err != nil {
				return
			}
		case <-ticker.C:
			c.Conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := c.Conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

