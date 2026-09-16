package auth

import (
	"errors"
	"fmt"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
	"orbitus/telemetry/internal/models"
)

// ValidateJWT verifies the Supabase token and extracts claims
func ValidateJWT(tokenString string) (*models.SupabaseClaims, error) {
	// Strip Bearer if present
	if strings.HasPrefix(tokenString, "Bearer ") {
		tokenString = strings.TrimPrefix(tokenString, "Bearer ")
	}

	secret := os.Getenv("SUPABASE_JWT_SECRET")
	if secret == "" {
		// Fallback for local development if not provided, though production must have it
		return nil, errors.New("SUPABASE_JWT_SECRET is not configured")
	}

	token, err := jwt.ParseWithClaims(tokenString, &models.SupabaseClaims{}, func(token *jwt.Token) (interface{}, error) {
		// Validate signing method
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(secret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*models.SupabaseClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("invalid token claims")
}

