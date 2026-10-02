-- ============================================================================
-- ORBITUS — PHASE 9/10: Multi-Tenant Membership & RLS
-- ============================================================================

-- 1. SECURITY DEFINER HELPER FUNCTIONS
-- These functions bypass RLS to lookup membership securely without infinite recursion.

CREATE OR REPLACE FUNCTION get_auth_user_id()
RETURNS UUID AS $$
  SELECT id FROM users WHERE auth_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION has_school_access(target_school_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM memberships 
    WHERE user_id = (SELECT id FROM users WHERE auth_id = auth.uid() LIMIT 1)
      AND school_id = target_school_id
      AND status = 'active'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Drop old policies that relied on users.school_id
DROP POLICY IF EXISTS "tenant_isolation_users" ON users;
DROP POLICY IF EXISTS "tenant_isolation_schools" ON schools;

-- 2. APPLY TENANT-SCOPED POLICIES
-- Schools: Users can only read schools they have an active membership in.
-- But we also need schools to be readable for onboarding/login. Let's make it public for now, or just active schools.
CREATE POLICY "tenant_read_schools" ON schools
  FOR SELECT USING (is_active = true);

-- Users: Users can read other users who share at least one active school membership.
CREATE POLICY "tenant_read_users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM memberships m1
      JOIN memberships m2 ON m1.school_id = m2.school_id
      WHERE m1.user_id = users.id 
        AND m2.user_id = get_auth_user_id()
        AND m1.status = 'active' 
        AND m2.status = 'active'
    )
  );

-- For tables with direct school_id references, we can dynamically recreate their read policies:
DO $$
DECLARE
    t_name TEXT;
    q TEXT;
BEGIN
    FOR t_name IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'school_id' 
          AND table_schema = 'public'
          AND table_name NOT IN ('schools', 'users', 'memberships', 'security_events', 'school_website_settings')
    LOOP
        -- Drop any existing tenant_read_* policy for idempotency
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I', 'tenant_read_' || t_name, t_name);
        
        -- Create the new policy checking has_school_access
        q := format('CREATE POLICY %I ON %I FOR SELECT USING (has_school_access(school_id))', 'tenant_read_' || t_name, t_name);
        EXECUTE q;
    END LOOP;
END $$;

-- 3. CASCADING POLICIES FOR TABLES WITHOUT school_id
-- Tables like route_stops that belong to routes, etc.

DROP POLICY IF EXISTS "tenant_read_route_stops" ON route_stops;
CREATE POLICY "tenant_read_route_stops" ON route_stops FOR SELECT USING (
  EXISTS (SELECT 1 FROM routes r WHERE r.id = route_stops.route_id AND has_school_access(r.school_id))
);

DROP POLICY IF EXISTS "tenant_read_student_parents" ON student_parents;
CREATE POLICY "tenant_read_student_parents" ON student_parents FOR SELECT USING (
  EXISTS (SELECT 1 FROM students s WHERE s.id = student_parents.student_id AND has_school_access(s.school_id))
);

DROP POLICY IF EXISTS "tenant_read_teacher_subjects" ON teacher_subjects;
CREATE POLICY "tenant_read_teacher_subjects" ON teacher_subjects FOR SELECT USING (
  EXISTS (SELECT 1 FROM users u 
          JOIN memberships m ON u.id = m.user_id 
          WHERE u.id = teacher_subjects.teacher_id 
            AND m.status = 'active' 
            AND has_school_access(m.school_id))
);

-- Bus telemetry - visible if user has access to route's school
DROP POLICY IF EXISTS "telemetry_read" ON bus_telemetry;
CREATE POLICY "tenant_read_bus_telemetry" ON bus_telemetry FOR SELECT USING (
  EXISTS (SELECT 1 FROM routes r WHERE r.id = bus_telemetry.route_id AND has_school_access(r.school_id))
);

-- ============================================================================
-- End of Phase 9/10 Migration
-- ============================================================================
