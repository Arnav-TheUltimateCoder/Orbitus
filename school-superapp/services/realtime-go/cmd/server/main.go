package main

import (
	"encoding/json"
	"log"
	"net/http"

	"golang.org/x/net/websocket"
	"school-superapp/realtime-go/internal/alerts"
	"school-superapp/realtime-go/internal/transit"
)

func main() {
	http.HandleFunc("/health", healthHandler)
	
	// Real-time WebSocket streaming endpoints
	http.Handle("/v1/streaming/transit/live", websocket.Handler(transit.WebSocketLocationHandler))
	http.Handle("/v1/streaming/safety/emergency", websocket.Handler(alerts.WebSocketEmergencyHandler))

	// Backward compatibility/direct REST triggers
	http.HandleFunc("/transit/location", transit.LocationHandler)
	http.HandleFunc("/alerts/emergency", alerts.EmergencyHandler)

	log.Println("Realtime service running on http://localhost:4200")
	log.Fatal(http.ListenAndServe(":4200", nil))
}

func healthHandler(response http.ResponseWriter, request *http.Request) {
	response.Header().Set("Content-Type", "application/json")
	json.NewEncoder(response).Encode(map[string]string{
		"ok":      "true",
		"service": "realtime-go",
	})
}

