/**
 * ORBITUS DIGITAL CAMPUS PLATFORM
 * Identity, Multi-Tenancy & MFA System Type Definitions
 * Phase 1: Database Model Contracts
 */

export type IdentityProvider = 'email' | 'google' | 'microsoft' | 'passkey';

export type MembershipStatus = 'active' | 'suspended' | 'pending' | 'revoked';

export type MfaMethodType = 'totp' | 'passkey';

export interface Role {
  id: string;
  name: string;
  display_name: string;
  description?: string | null;
  is_system: boolean;
  created_at: string;
}

export interface UserIdentity {
  id: string;
  user_id: string;
  provider: IdentityProvider;
  provider_user_id: string;
  identity_data: Record<string, unknown>;
  last_sign_in_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface Membership {
  id: string;
  user_id: string;
  school_id: string;
  status: MembershipStatus;
  is_default: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  // Joined relation fields
  school_name?: string;
  roles?: string[];
}

export interface MembershipRole {
  id: string;
  membership_id: string;
  role_id: string;
  granted_by?: string | null;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  active_membership_id?: string | null;
  session_token_hash: string;
  ip_address?: string | null;
  user_agent?: string | null;
  device_info: Record<string, unknown>;
  is_revoked: boolean;
  revoked_at?: string | null;
  revocation_reason?: string | null;
  last_activity_at: string;
  expires_at: string;
  created_at: string;
}

export interface Passkey {
  id: string;
  user_id: string;
  credential_id: string;
  public_key: string;
  counter: number;
  device_type: 'single_device' | 'multi_device';
  transports: string[];
  backed_up: boolean;
  aaguid?: string | null;
  friendly_name: string;
  is_revoked: boolean;
  revoked_at?: string | null;
  last_used_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MfaMethod {
  id: string;
  user_id: string;
  method_type: MfaMethodType;
  secret_encrypted?: string | null;
  is_verified: boolean;
  is_enabled: boolean;
  friendly_name: string;
  passkey_id?: string | null;
  last_used_at?: string | null;
  revoked_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecoveryCode {
  id: string;
  user_id: string;
  code_hash: string;
  salt: string;
  is_used: boolean;
  used_at?: string | null;
  created_at: string;
}

export interface EmailOtp {
  id: string;
  email: string;
  otp_hash: string;
  salt: string;
  purpose: 'login' | 'step_up' | 'mfa_recovery' | 'verify_email';
  expires_at: string;
  attempts_count: number;
  max_attempts: number;
  resend_after: string;
  is_consumed: boolean;
  consumed_at?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
}

export interface SecurityEvent {
  id: string;
  event_type: string;
  user_id?: string | null;
  school_id?: string | null;
  session_id?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
