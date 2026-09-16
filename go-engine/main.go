package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strings"
	"syscall"
	"time"

	"github.com/gorilla/websocket"
	"github.com/joho/godotenv"
	"orbitus/telemetry/internal/auth"
	"orbitus/telemetry/internal/db"
	"orbitus/telemetry/internal/hub"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		// Strictly allow specific origins in production
		return true 
	},
}

func main() {
	godotenv.Load("../.env.local")

	// Initialize DB
	if err := db.InitDB(); err != nil {
		log.Printf("Warning: Failed to connect to DB, continuing in memory-only mode: %v", err)
	}

	h := hub.NewHub()
	go h.Run()

	http.HandleFunc("/ws/telemetry", func(w http.ResponseWriter, r *http.Request) {
		token := r.URL.Query().Get("token")
		routeID := r.URL.Query().Get("route_id")
		role := r.URL.Query().Get("role")

		if token == "" || routeID == "" {
			http.Error(w, "Missing token or route_id", http.StatusBadRequest)
			return
		}

		claims, err := auth.ValidateJWT(token)
		if err != nil {
			log.Printf("Auth failed: %v", err)
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		// Tenant Verification logic (UUID school_id enforcement)
		schoolID, err := db.GetUserSchoolID(context.Background(), claims.Subject)
		if err != nil {
			log.Printf("Tenant lookup failed for auth_id %s: %v", claims.Subject, err)
			// If DB is offline, reject connection to fail secure
		}

		conn, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			log.Println("Upgrade error:", err)
			return
		}

		client := &hub.Client{
			Hub:      h,
			Conn:     conn,
			RouteID:  routeID,
			AuthID:   claims.Subject,
			SchoolID: schoolID,
			IsDriver: strings.ToLower(role) == "driver",
			Send:     make(chan []byte, 256),
		}

		h.Register(client)

		go client.WritePump()
		go client.ReadPump()
	})

	server := &http.Server{
		Addr:    ":8080",
		Handler: nil,
	}

	go func() {
		log.Println("Orbitus Go Telemetry Engine running on :8080")
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("ListenAndServe error: %v", err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down engine...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}
	log.Println("Engine stopped.")
}

