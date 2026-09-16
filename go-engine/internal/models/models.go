package models

import (
	"github.com/golang-jwt/jwt/v5"
	"time"
)

// TelemetryUpdate represents a GPS ping from a driver
type TelemetryUpdate struct {
	RouteID      string  `json:"route_id"`
	Lat          float64 `json:"lat"`
	Lng          float64 `json:"lng"`
	Speed        float64 `json:"speed"`
	Heading      float64 `json:"heading"`
	Accuracy     float64 `json:"accuracy"`
	IsOffline    bool    `json:"is_offline"`
	DelayMinutes int     `json:"delay_minutes"`
	Timestamp    time.Time `json:"-"` // Added internally
}

// SupabaseClaims represents the JWT claims from Supabase Auth
type SupabaseClaims struct {
	Role  string `json:"role"`
	Email string `json:"email"`
	Phone string `json:"phone"`
	jwt.RegisteredClaims
}

