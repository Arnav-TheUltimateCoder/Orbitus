-- ============================================================================
-- ORBITUS DIGITAL CAMPUS PLATFORM
-- Migration 03: Centralized Identity, Multi-Tenancy & MFA Gateway
-- ============================================================================
-- Architectural Principles:
-- 1. Multi-Tenant: users -> memberships -> schools
-- 2. Multi-Role: memberships -> membership_roles -> roles -> permissions
-- 3. Identity Providers: email (OTP), google, microsoft, passkey
-- 4. Authentication != Authorization
-- 5. No client-dictated roles or tenant boundaries
-- 6. No plaintext OTPs, secrets, passwords, or recovery codes stored
-- ============================================================================

-- Ensure crypto and uuid extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. ROLES TABLE (Decoupled System & School Roles)
-- ============================================================================
CREATE TABLE IF NOT EXISTS roles (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT NOT NULL UNIQUE,          -- 'admin', 'teacher', 'parent', 'student', 'staff', 'driver'
  display_name TEXT NOT NULL,
  description  TEXT,
  is_system    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now()
);

-- Seed baseline platform roles
INSERT INTO roles (name, display_name, description, is_system) VALUES
  ('admin', 'Campus Administrator', 'Full administrative authority for the tenant institution.', true),
  ('teacher', 'Faculty Member', 'Academic management, grading, attendance, and student progress oversight.', true),
  ('student', 'Student', 'Academic learning, materials access, timetable, and study resources.', true),
  ('parent', 'Parent / Guardian', 'Student tracking, fee payments, bus transit, and communication.', true),
  ('staff', 'Operations Staff', 'Operational support, front-desk, facilities, and administration.', true),
  ('driver', 'Transport Driver', 'Fleet operations, bus navigation, and passenger check-ins.', true)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description;

-- ============================================================================
-- 2. USERS TABLE UPGRADE (Global User Identity)
-- ============================================================================
-- Users are global accounts; school association and roles belong to memberships.
ALTER TABLE users ALTER COLUMN school_id DROP NOT NULL;
ALTER TABLE users ALTER COLUMN role DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_superadmin BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users(lower(email)) WHERE email IS NOT NULL;

-- ============================================================================
-- 3. IDENTITIES TABLE (Decoupled Auth Providers per User)
-- ============================================================================
CREATE TABLE IF NOT EXISTS identities (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider          TEXT NOT NULL CHECK (provider IN ('email', 'google', 'microsoft', 'passkey')),
  provider_user_id  TEXT NOT NULL,          -- email address, Google Sub ID, Microsoft OID, or Passkey Credential ID
  identity_data     JSONB DEFAULT '{}',     -- Verified public profile info (email_verified, name, picture)
  last_sign_in_at   TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now(),
  UNIQUE(provider, provider_user_id)
);

CREATE INDEX IF NOT EXISTS idx_identities_user_id ON identities(user_id);
CREATE INDEX IF NOT EXISTS idx_identities_lookup ON identities(provider, provider_user_id);

CREATE TRIGGER identities_updated_at BEFORE UPDATE ON identities
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 4. MEMBERSHIPS TABLE (Multi-Tenant User <-> School Junction)
-- ============================================================================
CREATE TABLE IF NOT EXISTS memberships (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id     UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending', 'revoked')),
  is_default    BOOLEAN DEFAULT false,
  metadata      JSONB DEFAULT '{}',
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, school_id)
);

CREATE INDEX IF NOT EXISTS idx_memberships_user ON memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_memberships_school ON memberships(school_id);
CREATE INDEX IF NOT EXISTS idx_memberships_status ON memberships(user_id, school_id, status);

CREATE TRIGGER memberships_updated_at BEFORE UPDATE ON memberships
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 5. MEMBERSHIP_ROLES TABLE (Role Binding per School Membership)
-- ============================================================================
CREATE TABLE IF NOT EXISTS membership_roles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  membership_id UUID NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  role_id       UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  granted_by    UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(membership_id, role_id)
);

CREATE INDEX IF NOT EXISTS idx_membership_roles_mem ON membership_roles(membership_id);
CREATE INDEX IF NOT EXISTS idx_membership_roles_role ON membership_roles(role_id);

-- ============================================================================
-- 6. PERMISSIONS TABLE INTEGRATION
-- ============================================================================
ALTER TABLE permissions ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id) ON DELETE CASCADE;
ALTER TABLE permissions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE permissions ALTER COLUMN school_id DROP NOT NULL;

CREATE INDEX IF NOT EXISTS idx_permissions_role ON permissions(role_id);

-- ============================================================================
-- 7. SESSIONS TABLE (Server-Side Managed Session Tracking)
-- ============================================================================
CREATE TABLE IF NOT EXISTS sessions (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  active_membership_id  UUID REFERENCES memberships(id) ON DELETE SET NULL,
  session_token_hash    TEXT NOT NULL UNIQUE, -- SHA-256 hash of random 256-bit session secret
  ip_address            TEXT,
  user_agent            TEXT,
  device_info           JSONB DEFAULT '{}',   -- Safe device & browser metadata
  is_revoked            BOOLEAN DEFAULT false,
  revoked_at            TIMESTAMPTZ,
  revocation_reason     TEXT,
  last_activity_at      TIMESTAMPTZ DEFAULT now(),
  expires_at            TIMESTAMPTZ NOT NULL,
  created_at            TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_active ON sessions(user_id, is_revoked, expires_at);
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(session_token_hash);
CREATE INDEX IF NOT EXISTS idx_sessions_membership ON sessions(active_membership_id);

-- ============================================================================
-- 8. PASSKEYS TABLE (WebAuthn Credentials)
-- ============================================================================
CREATE TABLE IF NOT EXISTS passkeys (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  credential_id     TEXT NOT NULL UNIQUE, -- Base64URL-encoded credential ID
  public_key        TEXT NOT NULL,        -- PEM or Base64URL-encoded public key
  counter           BIGINT NOT NULL DEFAULT 0,
  device_type       TEXT DEFAULT 'single_device' CHECK (device_type IN ('single_device', 'multi_device')),
  transports        TEXT[] DEFAULT '{}',  -- e.g. {'internal', 'usb', 'ble', 'nfc', 'hybrid'}
  backed_up         BOOLEAN DEFAULT false,
  aaguid            TEXT,
  friendly_name     TEXT NOT NULL DEFAULT 'Passkey',
  is_revoked        BOOLEAN DEFAULT false,
  revoked_at        TIMESTAMPTZ,
  last_used_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_passkeys_user ON passkeys(user_id);
CREATE INDEX IF NOT EXISTS idx_passkeys_cred_id ON passkeys(credential_id);

CREATE TRIGGER passkeys_updated_at BEFORE UPDATE ON passkeys
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 9. MFA_METHODS TABLE (TOTP & Strong Authentication Factors)
-- ============================================================================
CREATE TABLE IF NOT EXISTS mfa_methods (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  method_type       TEXT NOT NULL CHECK (method_type IN ('totp', 'passkey')),
  secret_encrypted  TEXT,                 -- Encrypted secret at rest for TOTP; NULL for passkey
  is_verified       BOOLEAN DEFAULT false,
  is_enabled        BOOLEAN DEFAULT true,
  friendly_name     TEXT NOT NULL DEFAULT 'Authenticator App',
  passkey_id        UUID REFERENCES passkeys(id) ON DELETE CASCADE,
  last_used_at      TIMESTAMPTZ,
  revoked_at        TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mfa_methods_user ON mfa_methods(user_id, is_enabled);

CREATE TRIGGER mfa_methods_updated_at BEFORE UPDATE ON mfa_methods
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 10. RECOVERY_CODES TABLE (Hashed, Single-Use Emergency Access Codes)
-- ============================================================================
CREATE TABLE IF NOT EXISTS recovery_codes (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash     TEXT NOT NULL,            -- Salted cryptographic hash of the 10-char recovery code
  salt          TEXT NOT NULL,
  is_used       BOOLEAN DEFAULT false,
  used_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recovery_codes_user ON recovery_codes(user_id, is_used);

-- ============================================================================
-- 11. EMAIL_OTPS TABLE (Brevo Transactional Verification Vault)
-- ============================================================================
CREATE TABLE IF NOT EXISTS email_otps (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email             TEXT NOT NULL,
  otp_hash          TEXT NOT NULL,        -- Cryptographic HMAC-SHA256 of 6-digit OTP
  salt              TEXT NOT NULL,
  purpose           TEXT NOT NULL DEFAULT 'login' CHECK (purpose IN ('login', 'step_up', 'mfa_recovery', 'verify_email')),
  expires_at        TIMESTAMPTZ NOT NULL,
  attempts_count    INT NOT NULL DEFAULT 0,
  max_attempts      INT NOT NULL DEFAULT 5,
  resend_after      TIMESTAMPTZ NOT NULL, -- Cooldown enforcement
  is_consumed       BOOLEAN DEFAULT false,
  consumed_at       TIMESTAMPTZ,
  ip_address        TEXT,
  user_agent        TEXT,
  created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_otps_lookup ON email_otps(lower(email), is_consumed, expires_at);
CREATE INDEX IF NOT EXISTS idx_email_otps_created ON email_otps(created_at DESC);

-- ============================================================================
-- 12. LOGIN_ATTEMPTS TABLE (Rate Limiting & Abuse Prevention)
-- ============================================================================
CREATE TABLE IF NOT EXISTS login_attempts (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  identifier      TEXT NOT NULL,          -- Normalized email, phone, or token
  ip_address      TEXT,
  user_agent      TEXT,
  method          TEXT NOT NULL CHECK (method IN ('email_otp', 'google', 'microsoft', 'passkey')),
  success         BOOLEAN NOT NULL,
  failure_reason  TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_attempts_lookup ON login_attempts(lower(identifier), created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip ON login_attempts(ip_address, created_at DESC);

-- ============================================================================
-- 13. SECURITY_EVENTS TABLE (Identity Lifecycle & Audit Timeline)
-- ============================================================================
CREATE TABLE IF NOT EXISTS security_events (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type    TEXT NOT NULL,            -- 'otp.requested', 'otp.verified', 'oauth.login', 'passkey.auth', 'mfa.enabled', 'session.revoked'
  user_id       UUID REFERENCES users(id) ON DELETE SET NULL,
  school_id     UUID REFERENCES schools(id) ON DELETE SET NULL,
  session_id    UUID REFERENCES sessions(id) ON DELETE SET NULL,
  ip_address    TEXT,
  user_agent    TEXT,
  metadata      JSONB DEFAULT '{}',       -- Safe event payload (NEVER secrets or OTPs)
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_events_user ON security_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_type ON security_events(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_school ON security_events(school_id, created_at DESC);

-- ============================================================================
-- 14. AUDIT_LOGS ENHANCEMENTS
-- ============================================================================
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS session_id UUID REFERENCES sessions(id) ON DELETE SET NULL;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_email TEXT;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'success';
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS user_agent TEXT;

-- ============================================================================
-- 15. BACKWARD-COMPATIBLE DATA MIGRATION
-- ============================================================================
-- Migrate any existing single-tenant users into multi-tenant memberships
DO $$
DECLARE
  rec RECORD;
  v_role_id UUID;
  v_membership_id UUID;
BEGIN
  FOR rec IN 
    SELECT id, school_id, role, email FROM users WHERE school_id IS NOT NULL
  LOOP
    -- 1. Insert membership if not already existing
    INSERT INTO memberships (user_id, school_id, status, is_default)
    VALUES (rec.id, rec.school_id, 'active', true)
    ON CONFLICT (user_id, school_id) DO UPDATE SET is_default = true
    RETURNING id INTO v_membership_id;

    -- 2. Link role if present
    IF rec.role IS NOT NULL THEN
      SELECT id INTO v_role_id FROM roles WHERE name = rec.role;
      IF v_role_id IS NOT NULL AND v_membership_id IS NOT NULL THEN
        INSERT INTO membership_roles (membership_id, role_id)
        VALUES (v_membership_id, v_role_id)
        ON CONFLICT (membership_id, role_id) DO NOTHING;
      END IF;
    END IF;

    -- 3. Link email identity if present
    IF rec.email IS NOT NULL THEN
      INSERT INTO identities (user_id, provider, provider_user_id, identity_data)
      VALUES (rec.id, 'email', lower(rec.email), jsonb_build_object('email', rec.email, 'email_verified', true))
      ON CONFLICT (provider, provider_user_id) DO NOTHING;
    END IF;
  END LOOP;
END $$;

-- ============================================================================
-- 16. ROW-LEVEL SECURITY (RLS) FOUNDATIONS
-- ============================================================================
ALTER TABLE identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE passkeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE mfa_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE recovery_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;

-- Baseline Read Policy: Public roles viewable
CREATE POLICY roles_read_all ON roles FOR SELECT USING (true);

-- User-scoped policies for self-management:
CREATE POLICY identities_self ON identities
  FOR ALL USING (auth.uid() = user_id OR user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY memberships_self ON memberships
  FOR SELECT USING (auth.uid() = user_id OR user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY sessions_self ON sessions
  FOR SELECT USING (auth.uid() = user_id OR user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY passkeys_self ON passkeys
  FOR ALL USING (auth.uid() = user_id OR user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY mfa_methods_self ON mfa_methods
  FOR ALL USING (auth.uid() = user_id OR user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
