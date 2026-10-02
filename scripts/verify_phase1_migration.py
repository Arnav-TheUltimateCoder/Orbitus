"""
ORBITUS DIGITAL CAMPUS PLATFORM
Verification Script for Phase 1 Migration: 03_identity_and_mfa_gateway.sql
"""

import re
import sys
from pathlib import Path

REQUIRED_TABLES = [
    "roles",
    "identities",
    "memberships",
    "membership_roles",
    "sessions",
    "passkeys",
    "mfa_methods",
    "recovery_codes",
    "email_otps",
    "login_attempts",
    "security_events",
]

BANNED_WORDS = [
    r"\boperating\s+system\b",
    r"\boperating\s+sys\b",
    r"\bschool\s+os\b",
    r"\bcampus\s+os\b",
    r"\borbitus\s+os\b",
]

def main():
    migration_path = Path("database/migrations/03_identity_and_mfa_gateway.sql")
    if not migration_path.exists():
        print(f"FAILED: Migration not found at {migration_path}")
        sys.exit(1)
        
    sql = migration_path.read_text(encoding="utf-8")
    
    print("[1] Verifying Banned Terminology...")
    for pattern in BANNED_WORDS:
        match = re.search(pattern, sql, re.IGNORECASE)
        if match:
            print(f"FAILED: Found banned word '{match.group(0)}' in migration!")
            sys.exit(1)
    print(" -> PASSED: Zero banned terms found.")

    print("[2] Verifying Required Table Definitions...")
    for table in REQUIRED_TABLES:
        pattern = rf"CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+{table}\b"
        if not re.search(pattern, sql, re.IGNORECASE):
            print(f"FAILED: Missing CREATE TABLE for '{table}'")
            sys.exit(1)
        print(f" -> Table '{table}' verified.")

    print("[3] Verifying Row-Level Security (RLS) Enablement...")
    for table in REQUIRED_TABLES:
        pattern = rf"ALTER\s+TABLE\s+{table}\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY"
        if not re.search(pattern, sql, re.IGNORECASE):
            print(f"FAILED: Missing ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
            sys.exit(1)
    print(" -> PASSED: All 11 tables have RLS enabled.")

    print("[4] Verifying Foreign Key Referential Integrity...")
    fk_checks = [
        ("identities", "REFERENCES users(id)"),
        ("memberships", "REFERENCES users(id)"),
        ("memberships", "REFERENCES schools(id)"),
        ("membership_roles", "REFERENCES memberships(id)"),
        ("membership_roles", "REFERENCES roles(id)"),
        ("sessions", "REFERENCES users(id)"),
        ("passkeys", "REFERENCES users(id)"),
        ("mfa_methods", "REFERENCES users(id)"),
        ("recovery_codes", "REFERENCES users(id)"),
    ]
    for table, fk in fk_checks:
        if fk not in sql:
            print(f"FAILED: Missing FK '{fk}' in table '{table}'")
            sys.exit(1)
    print(" -> PASSED: All relational foreign keys verified.")

    print("[5] Verifying Audit Logs Enhancement...")
    if "ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS session_id" not in sql:
        print("FAILED: Missing audit_logs session_id integration")
        sys.exit(1)
    print(" -> PASSED: Audit logs properly integrated with session tracking.")

    print("\nALL PHASE 1 MIGRATION VALIDATIONS PASSED SUCCESSFULLY.")

if __name__ == "__main__":
    main()
