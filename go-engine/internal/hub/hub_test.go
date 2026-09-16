package hub

import (
	"testing"
	"time"
	"orbitus/telemetry/internal/models"
)

func TestHubRegistration(t *testing.T) {
	h := NewHub()
	go h.Run()

	c := &Client{
		Hub:     h,
		RouteID: "route-123",
		Send:    make(chan []byte, 10),
	}

	h.Register(c)
	time.Sleep(50 * time.Millisecond)

	if len(h.Subscribers["route-123"]) != 1 {
		t.Errorf("Expected 1 client subscribed to route-123, got %d", len(h.Subscribers["route-123"]))
	}
}

func TestTelemetryBatching(t *testing.T) {
	h := NewHub()
	go h.Run()

	update := models.TelemetryUpdate{
		RouteID: "route-123",
		Lat:     12.9716,
		Lng:     77.5946,
	}

	h.broadcast <- update
	time.Sleep(50 * time.Millisecond)

	h.mu.Lock()
	defer h.mu.Unlock()
	if len(h.TelemetryBuffer) != 1 {
		t.Errorf("Expected 1 update in buffer, got %d", len(h.TelemetryBuffer))
	}
}

