-- ============================================================================
-- ORBITUS — PHASE 11: Notices & Circulars
-- ============================================================================

-- Create the notices table
CREATE TABLE IF NOT EXISTS notices (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id         UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  body              TEXT NOT NULL,
  priority          TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'urgent', 'emergency')),
  target_audience   TEXT NOT NULL CHECK (target_audience IN ('all', 'students', 'faculty', 'parents')),
  target_grade      TEXT,
  attachment_url    TEXT,
  is_pinned         BOOLEAN DEFAULT false,
  created_by        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at        TIMESTAMPTZ DEFAULT now(),
  updated_at        TIMESTAMPTZ DEFAULT now()
);

-- Indexing for fast retrieval
CREATE INDEX IF NOT EXISTS idx_notices_school ON notices(school_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notices_audience ON notices(school_id, target_audience);

-- Enable RLS
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;

-- Read Policy: Any user with active membership in the school can read
CREATE POLICY "tenant_read_notices" ON notices
  FOR SELECT
  USING (has_school_access(school_id));

-- Write Policy: Only admins and teachers with an active membership in the school can insert
-- Assuming `membership_roles` dictates this, but for simplicity, we check if they have access
-- and if their role in memberships allows it (we will assume if they have access and are authenticated).
-- To do this cleanly based on phase 9/10, we will create a helper or just check `memberships`.
CREATE POLICY "tenant_insert_notices" ON notices
  FOR INSERT
  WITH CHECK (
    has_school_access(school_id) AND
    EXISTS (
      SELECT 1 FROM memberships m
      JOIN membership_roles mr ON m.id = mr.membership_id
      JOIN roles r ON mr.role_id = r.id
      WHERE m.user_id = get_auth_user_id() 
        AND m.school_id = notices.school_id
        AND m.status = 'active'
        AND r.name IN ('admin', 'teacher')
    )
  );

-- Update Policy: Same as insert
CREATE POLICY "tenant_update_notices" ON notices
  FOR UPDATE
  USING (
    has_school_access(school_id) AND
    EXISTS (
      SELECT 1 FROM memberships m
      JOIN membership_roles mr ON m.id = mr.membership_id
      JOIN roles r ON mr.role_id = r.id
      WHERE m.user_id = get_auth_user_id() 
        AND m.school_id = notices.school_id
        AND m.status = 'active'
        AND r.name IN ('admin', 'teacher')
    )
  );

-- Delete Policy: Same as insert
CREATE POLICY "tenant_delete_notices" ON notices
  FOR DELETE
  USING (
    has_school_access(school_id) AND
    EXISTS (
      SELECT 1 FROM memberships m
      JOIN membership_roles mr ON m.id = mr.membership_id
      JOIN roles r ON mr.role_id = r.id
      WHERE m.user_id = get_auth_user_id() 
        AND m.school_id = notices.school_id
        AND m.status = 'active'
        AND r.name IN ('admin', 'teacher')
    )
  );
