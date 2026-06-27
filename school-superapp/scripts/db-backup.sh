#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"

FILE="$BACKUP_DIR/school-superapp-$(date +%Y%m%d-%H%M%S).sql"
pg_dump "${DATABASE_URL:-postgresql://school:school@localhost:5432/school_superapp}" > "$FILE"
echo "Database backup written to $FILE"
