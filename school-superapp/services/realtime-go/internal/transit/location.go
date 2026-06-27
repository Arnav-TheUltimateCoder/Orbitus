package transit

import (
	"encoding/json"
	"net/http"
	"sync"
	"time"

	"golang.org/x/net/websocket"
)

type LocationUpdate struct {
	BusNumber string  `json:"busNumber"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
	SpeedKmph float64 `json:"speedKmph"`
	UpdatedAt string  `json:"updatedAt"`
}

type ClientAction struct {
	Action    string  `json:"action"` // "subscribe" or "update"
	BusNumber string  `json:"busNumber"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
	SpeedKmph float64 `json:"speedKmph"`
}

type Hub struct {
	subscribers map[string][]*websocket.Conn
	mu          sync.Mutex
}

var globalHub = Hub{
	subscribers: make(map[string][]*websocket.Conn),
}

func (h *Hub) Subscribe(busNumber string, ws *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.subscribers[busNumber] = append(h.subscribers[busNumber], ws)
}

func (h *Hub) Unsubscribe(ws *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for bus, conns := range h.subscribers {
		for i, conn := range conns {
			if conn == ws {
				h.subscribers[bus] = append(conns[:i], conns[i+1:]...)
				break
			}
		}
	}
}

func (h *Hub) Broadcast(busNumber string, update LocationUpdate) {
	h.mu.Lock()
	defer h.mu.Unlock()
	conns, ok := h.subscribers[busNumber]
	if !ok {
		return
	}
	data, err := json.Marshal(update)
	if err != nil {
		return
	}
	for _, ws := range conns {
		_, _ = ws.Write(data)
	}
}

func LocationHandler(response http.ResponseWriter, request *http.Request) {
	update := LocationUpdate{
		BusNumber: "12",
		Latitude:  28.6139,
		Longitude: 77.2090,
		SpeedKmph: 24.5,
		UpdatedAt: time.Now().UTC().Format(time.RFC3339),
	}

	response.Header().Set("Content-Type", "application/json")
	json.NewEncoder(response).Encode(update)
}

func WebSocketLocationHandler(ws *websocket.Conn) {
	defer func() {
		globalHub.Unsubscribe(ws)
		ws.Close()
	}()

	for {
		var action ClientAction
		err := websocket.JSON.Receive(ws, &action)
		if err != nil {
			break
		}

		if action.Action == "subscribe" {
			globalHub.Subscribe(action.BusNumber, ws)
			initialUpdate := LocationUpdate{
				BusNumber: action.BusNumber,
				Latitude:  28.6139,
				Longitude: 77.2090,
				SpeedKmph: 30.0,
				UpdatedAt: time.Now().UTC().Format(time.RFC3339),
			}
			_ = websocket.JSON.Send(ws, initialUpdate)
			
			go runSimulation(action.BusNumber)
		} else if action.Action == "update" {
			update := LocationUpdate{
				BusNumber: action.BusNumber,
				Latitude:  action.Latitude,
				Longitude: action.Longitude,
				SpeedKmph: action.SpeedKmph,
				UpdatedAt: time.Now().UTC().Format(time.RFC3339),
			}
			globalHub.Broadcast(action.BusNumber, update)
		}
	}
}

func runSimulation(busNumber string) {
	ticker := time.NewTicker(4 * time.Second)
	defer ticker.Stop()

	lat := 28.6139
	lon := 77.2090

	for range ticker.C {
		globalHub.mu.Lock()
		conns := globalHub.subscribers[busNumber]
		activeCount := len(conns)
		globalHub.mu.Unlock()

		if activeCount == 0 {
			break
		}

		lat += 0.0005
		lon += 0.0003

		update := LocationUpdate{
			BusNumber: busNumber,
			Latitude:  lat,
			Longitude: lon,
			SpeedKmph: 32.5,
			UpdatedAt: time.Now().UTC().Format(time.RFC3339),
		}
		globalHub.Broadcast(busNumber, update)
	}
}
