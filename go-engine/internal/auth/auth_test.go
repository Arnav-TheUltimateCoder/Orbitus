package auth

import (
	"os"
	"testing"
)

func TestValidateJWT_NoSecret(t *testing.T) {
	os.Unsetenv("SUPABASE_JWT_SECRET")
	_, err := ValidateJWT("some-token")
	if err == nil || err.Error() != "SUPABASE_JWT_SECRET is not configured" {
		t.Errorf("Expected secret configuration error, got: %v", err)
	}
}

