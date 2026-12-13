CREATE TABLE IF NOT EXISTS sync_receipts (
  mutation_id TEXT PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (entity_type IN ('attendance', 'notice', 'grade')),
  payload JSONB NOT NULL DEFAULT '{}',
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sync_receipts_tenant
  ON sync_receipts(tenant_id, processed_at DESC);

ALTER TABLE sync_receipts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_read_sync_receipts ON sync_receipts;
CREATE POLICY tenant_read_sync_receipts ON sync_receipts
  FOR SELECT USING (has_school_access(tenant_id));
