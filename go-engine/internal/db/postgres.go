package db

import (
	"context"
	"errors"
	"fmt"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"orbitus/telemetry/internal/models"
)

var Pool *pgxpool.Pool

func InitDB() error {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return errors.New("DATABASE_URL is required")
	}

	config, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		return err
	}

	config.MaxConns = 20
	config.MaxConnIdleTime = 5 * time.Minute

	Pool, err = pgxpool.NewWithConfig(context.Background(), config)
	if err != nil {
		return err
	}

	// Verify connection
	return Pool.Ping(context.Background())
}

// GetUserSchoolID retrieves the UUID school_id for a given auth_id
// We do NOT use school_code. We strictly use UUID school_id.
func GetUserSchoolID(ctx context.Context, authID string) (string, error) {
	var schoolID string
	err := Pool.QueryRow(ctx, "SELECT school_id FROM users WHERE auth_id = $1 LIMIT 1", authID).Scan(&schoolID)
	if err != nil {
		return "", err
	}
	return schoolID, nil
}

// BatchInsertTelemetry buffers and inserts multiple telemetry records efficiently
func BatchInsertTelemetry(ctx context.Context, records []models.TelemetryUpdate) error {
	if len(records) == 0 {
		return nil
	}

	// In a production system, we'd use pgx.CopyFrom for high throughput.
	// For this engine, an unnested bulk insert or multi-value insert works well.
	query := "INSERT INTO bus_telemetry (route_id, lat, lng, speed, heading, accuracy, is_offline, delay_minutes) VALUES "
	
	// Simplified loop for demonstration (Use CopyFrom for true bulk in production)
	for _, rec := range records {
		_, err := Pool.Exec(ctx, "INSERT INTO bus_telemetry (route_id, lat, lng, speed, heading, accuracy, is_offline, delay_minutes) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
			rec.RouteID, rec.Lat, rec.Lng, rec.Speed, rec.Heading, rec.Accuracy, rec.IsOffline, rec.DelayMinutes)
		if err != nil {
			return err
		}
	}
	return nil
}

