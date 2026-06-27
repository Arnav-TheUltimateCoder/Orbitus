package alerts

import (
	"encoding/json"
	"net/http"
	"sync"
	"time"

	"golang.org/x/net/websocket"
)

type EmergencyAlert struct {
	AlertID   string `json:"alertId"`
	Scope     string `json:"scope"`
	Status    string `json:"status"`
	CreatedAt string `json:"createdAt"`
}

type TriggerAction struct {
	Action string `json:"action"` // "trigger"
	Scope  string `json:"scope"`
	Status string `json:"status"`
}

type AlertHub struct {
	listeners []*websocket.Conn
	mu        sync.Mutex
}

var globalAlertHub = AlertHub{
	listeners: make([]*websocket.Conn, 0),
}

func (h *AlertHub) Add(ws *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.listeners = append(h.listeners, ws)
}

func (h *AlertHub) Remove(ws *websocket.Conn) {
	h.mu.Lock()
	defer h.mu.Unlock()
	for i, conn := range h.listeners {
		if conn == ws {
			h.listeners = append(h.listeners[:i], h.listeners[i+1:]...)
			break
		}
	}
}

func (h *AlertHub) Broadcast(alert EmergencyAlert) {
	h.mu.Lock()
	defer h.mu.Unlock()
	data, err := json.Marshal(alert)
	if err != nil {
		return
	}
	for _, ws := range h.listeners {
		_, _ = ws.Write(data)
	}
}

func EmergencyHandler(response http.ResponseWriter, request *http.Request) {
	alert := EmergencyAlert{
		AlertID:   "alert-1007",
		Scope:     "transport",
		Status:    "dispatch-ready",
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}

	response.Header().Set("Content-Type", "application/json")
	json.NewEncoder(response).Encode(alert)
}

func WebSocketEmergencyHandler(ws *websocket.Conn) {
	globalAlertHub.Add(ws)
	defer func() {
		globalAlertHub.Remove(ws)
		ws.Close()
	}()

	for {
		var trigger TriggerAction
		err := websocket.JSON.Receive(ws, &trigger)
		if err != nil {
			break
		}

		if trigger.Action == "trigger" {
			alert := EmergencyAlert{
				AlertID:   "ALERT-" + time.Now().UTC().Format("150405"),
				Scope:     trigger.Scope,
				Status:    trigger.Status,
				CreatedAt: time.Now().UTC().Format(time.RFC3339),
			}
			globalAlertHub.Broadcast(alert)
		}
	}
}
