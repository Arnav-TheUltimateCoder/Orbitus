-- ORBITUS: Handover Schema Alignment, RBAC Policies & Standalone RPCs

-- 1. Expand role and notice priority constraints
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('admin', 'teacher', 'parent', 'student', 'staff', 'driver', 'receptionist', 'accountant', 'admissions_officer'));

ALTER TABLE notices DROP CONSTRAINT IF EXISTS notices_priority_check;
ALTER TABLE notices ADD CONSTRAINT notices_priority_check
  CHECK (priority IN ('low', 'normal', 'high', 'urgent', 'critical'));

-- 2. Ensure receptionist, accountant, and admissions_officer roles + permissions exist
INSERT INTO roles (name, display_name, description, is_system) VALUES
  ('receptionist', 'Receptionist / Front Desk', 'Front-desk registration, admissions, visitors, appointments, and document handoffs.', true),
  ('accountant', 'Accountant / Finance Officer', 'Fee collection, reconciliation, expenses, receipts, and finance reports.', true),
  ('admissions_officer', 'Admissions Maker / Officer', 'Student admission intake, enrollment verification, document review, and section assignment.', true)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  is_system = EXCLUDED.is_system;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, p.resource, p.actions
FROM roles r
CROSS JOIN (VALUES
  ('receptionist', 'students', ARRAY['create','read','update']),
  ('receptionist', 'visitors', ARRAY['create','read','update','checkout']),
  ('receptionist', 'appointments', ARRAY['create','read','update','cancel']),
  ('receptionist', 'documents', ARRAY['create','read','issue','archive']),
  ('admissions_officer', 'students', ARRAY['create','read','update']),
  ('admissions_officer', 'enrollments', ARRAY['create','read','update']),
  ('admissions_officer', 'documents', ARRAY['create','read','issue']),
  ('admissions_officer', 'appointments', ARRAY['create','read','update']),
  ('accountant', 'fees', ARRAY['create','read','collect','reconcile','refund']),
  ('accountant', 'expenses', ARRAY['create','read','update','approve']),
  ('accountant', 'finance_reports', ARRAY['read','export'])
) AS p(role_name, resource, actions)
WHERE r.name = p.role_name
  AND NOT EXISTS (
    SELECT 1 FROM permissions ex
    WHERE ex.role_id = r.id AND ex.school_id IS NULL AND ex.resource = p.resource
  );

-- 3. Extend visitors and add appointments & expenses tables
ALTER TABLE visitors
  ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Parent',
  ADD COLUMN IF NOT EXISTS host_staff TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_number TEXT;

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  visitor_name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Scheduled' CHECK (status IN ('Scheduled', 'Arrived', 'Completed', 'Cancelled')),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_appointments_school ON appointments(school_id, appointment_date DESC);

CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Approved', 'Rejected')),
  recorded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_expenses_school ON expenses(school_id, expense_date DESC);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- 4. Role resolution helper for RLS & SECURITY DEFINER RPCs
CREATE OR REPLACE FUNCTION has_school_role(target_school_id UUID, allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT (auth.jwt() ->> 'email') = 'arnavshesh@gmail.com'
  OR EXISTS (
    SELECT 1
    FROM memberships m
    JOIN membership_roles mr ON mr.membership_id = m.id
    JOIN roles r ON r.id = mr.role_id
    WHERE m.user_id = get_auth_user_id()
      AND m.school_id = target_school_id
      AND m.status = 'active'
      AND r.name = ANY(allowed_roles)
  )
  OR EXISTS (
    SELECT 1
    FROM users u
    WHERE (u.auth_id = auth.uid() OR u.id = auth.uid())
      AND u.school_id = target_school_id
      AND u.is_active = true
      AND u.role = ANY(allowed_roles)
  );
$$;

-- 5. Fix missing membership_roles SELECT policy and visitor read policy
DROP POLICY IF EXISTS membership_roles_self_or_tenant ON membership_roles;
CREATE POLICY membership_roles_self_or_tenant ON membership_roles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM memberships m
      WHERE m.id = membership_roles.membership_id
        AND (m.user_id = get_auth_user_id() OR has_school_access(m.school_id))
    )
  );

DROP POLICY IF EXISTS "tenant_read_visitors" ON visitors;
CREATE POLICY "tenant_read_visitors" ON visitors
  FOR SELECT USING (has_school_access(school_id));

DROP POLICY IF EXISTS "tenant_read_appointments" ON appointments;
CREATE POLICY "tenant_read_appointments" ON appointments
  FOR SELECT USING (has_school_access(school_id));

DROP POLICY IF EXISTS "tenant_read_expenses" ON expenses;
CREATE POLICY "tenant_read_expenses" ON expenses
  FOR SELECT USING (has_school_access(school_id));

-- 6. Tenant-scoped write policies
DROP POLICY IF EXISTS "tenant_write_students" ON students;
CREATE POLICY "tenant_write_students" ON students
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']));

DROP POLICY IF EXISTS "tenant_write_academic_years" ON academic_years;
CREATE POLICY "tenant_write_academic_years" ON academic_years
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']));

DROP POLICY IF EXISTS "tenant_write_enrollments" ON enrollments;
CREATE POLICY "tenant_write_enrollments" ON enrollments
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']));

DROP POLICY IF EXISTS "tenant_write_classes" ON classes;
CREATE POLICY "tenant_write_classes" ON classes
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_write_sections" ON sections;
CREATE POLICY "tenant_write_sections" ON sections
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_write_subjects" ON subjects;
CREATE POLICY "tenant_write_subjects" ON subjects
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_write_attendance" ON attendance;
CREATE POLICY "tenant_write_attendance" ON attendance
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_write_notices" ON notices;
CREATE POLICY "tenant_write_notices" ON notices
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher','receptionist']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher','receptionist']));

DROP POLICY IF EXISTS "tenant_write_invoices" ON invoices;
CREATE POLICY "tenant_write_invoices" ON invoices
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','accountant']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','accountant']));

DROP POLICY IF EXISTS "tenant_write_invoice_items" ON invoice_items;
CREATE POLICY "tenant_write_invoice_items" ON invoice_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM invoices i WHERE i.id = invoice_items.invoice_id AND has_school_role(i.school_id, ARRAY['admin','accountant']))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM invoices i WHERE i.id = invoice_items.invoice_id AND has_school_role(i.school_id, ARRAY['admin','accountant']))
  );

DROP POLICY IF EXISTS "tenant_write_payments" ON payments;
CREATE POLICY "tenant_write_payments" ON payments
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','accountant']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','accountant']));

DROP POLICY IF EXISTS "tenant_write_receipts" ON receipts;
CREATE POLICY "tenant_write_receipts" ON receipts
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','accountant']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','accountant']));

DROP POLICY IF EXISTS "tenant_write_expenses" ON expenses;
CREATE POLICY "tenant_write_expenses" ON expenses
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','accountant']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','accountant']));

DROP POLICY IF EXISTS "tenant_write_visitors" ON visitors;
CREATE POLICY "tenant_write_visitors" ON visitors
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']));

DROP POLICY IF EXISTS "tenant_write_appointments" ON appointments;
CREATE POLICY "tenant_write_appointments" ON appointments
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer']));

DROP POLICY IF EXISTS "tenant_write_documents" ON documents;
CREATE POLICY "tenant_write_documents" ON documents
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','receptionist','admissions_officer','teacher']));

DROP POLICY IF EXISTS "tenant_insert_incidents" ON incidents;
CREATE POLICY "tenant_insert_incidents" ON incidents
  FOR INSERT WITH CHECK (has_school_access(school_id));

DROP POLICY IF EXISTS "tenant_update_incidents" ON incidents;
CREATE POLICY "tenant_update_incidents" ON incidents
  FOR UPDATE USING (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_write_quizzes" ON quizzes;
CREATE POLICY "tenant_write_quizzes" ON quizzes
  FOR ALL USING (has_school_role(school_id, ARRAY['admin','teacher']))
  WITH CHECK (has_school_role(school_id, ARRAY['admin','teacher']));

DROP POLICY IF EXISTS "tenant_read_quiz_questions" ON quiz_questions;
CREATE POLICY "tenant_read_quiz_questions" ON quiz_questions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM quizzes q WHERE q.id = quiz_questions.quiz_id AND has_school_access(q.school_id))
  );

DROP POLICY IF EXISTS "tenant_write_quiz_questions" ON quiz_questions;
CREATE POLICY "tenant_write_quiz_questions" ON quiz_questions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM quizzes q WHERE q.id = quiz_questions.quiz_id AND has_school_role(q.school_id, ARRAY['admin','teacher']))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM quizzes q WHERE q.id = quiz_questions.quiz_id AND has_school_role(q.school_id, ARRAY['admin','teacher']))
  );

DROP POLICY IF EXISTS "tenant_write_sync_receipts" ON sync_receipts;
CREATE POLICY "tenant_write_sync_receipts" ON sync_receipts
  FOR INSERT WITH CHECK (has_school_access(tenant_id) AND user_id = get_auth_user_id());

DROP POLICY IF EXISTS "tenant_write_bus_telemetry" ON bus_telemetry;
CREATE POLICY "tenant_write_bus_telemetry" ON bus_telemetry
  FOR ALL USING (
    EXISTS (SELECT 1 FROM routes r WHERE r.id = bus_telemetry.route_id AND has_school_role(r.school_id, ARRAY['admin','driver']))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM routes r WHERE r.id = bus_telemetry.route_id AND has_school_role(r.school_id, ARRAY['admin','driver']))
  );

DROP POLICY IF EXISTS "tenant_write_tenant_configs" ON tenant_configs;
CREATE POLICY "tenant_write_tenant_configs" ON tenant_configs
  FOR ALL USING (has_school_role(tenant_id, ARRAY['admin']))
  WITH CHECK (has_school_role(tenant_id, ARRAY['admin']));

-- 7. Standalone Next.js SECURITY DEFINER RPCs for onboarding, OTPs & enrollment transfers
CREATE OR REPLACE FUNCTION transfer_student_division_v2(
  p_school_id UUID,
  p_student_id UUID,
  p_academic_year_id UUID,
  p_effective_date DATE,
  p_new_class_id UUID,
  p_new_section_id UUID,
  p_new_roll_no INT,
  p_exit_reason TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_segment enrollments%ROWTYPE;
  created_segment enrollments%ROWTYPE;
BEGIN
  IF current_setting('role', true) <> 'service_role'
     AND NOT has_school_role(p_school_id, ARRAY['admin','receptionist','admissions_officer']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF p_new_roll_no <= 0
    OR NOT EXISTS (SELECT 1 FROM students WHERE id = p_student_id AND school_id = p_school_id AND status = 'active')
    OR NOT EXISTS (SELECT 1 FROM academic_years WHERE id = p_academic_year_id AND school_id = p_school_id)
    OR NOT EXISTS (SELECT 1 FROM classes WHERE id = p_new_class_id AND school_id = p_school_id)
    OR NOT EXISTS (SELECT 1 FROM sections WHERE id = p_new_section_id AND school_id = p_school_id AND class_id = p_new_class_id)
  THEN
    RAISE EXCEPTION 'Invalid tenant or enrollment target';
  END IF;

  SELECT * INTO current_segment
  FROM enrollments
  WHERE school_id = p_school_id
    AND student_id = p_student_id
    AND academic_year_id = p_academic_year_id
    AND status = 'active'
    AND effective_from <= p_effective_date
    AND (effective_to IS NULL OR effective_to >= p_effective_date)
  ORDER BY effective_from DESC
  LIMIT 1
  FOR UPDATE;

  IF current_segment.id IS NULL THEN
    RAISE EXCEPTION 'No enrollment is active on the effective date';
  END IF;

  IF current_segment.effective_from < p_effective_date THEN
    UPDATE enrollments
    SET effective_to = p_effective_date - 1,
        status = 'section_changed',
        exit_reason = COALESCE(p_exit_reason, 'Division changed'),
        updated_at = now()
    WHERE id = current_segment.id;

    INSERT INTO enrollments (
      school_id, student_id, academic_year_id, class_id, section_id,
      roll_no, effective_from, status
    )
    VALUES (
      p_school_id, p_student_id, p_academic_year_id, p_new_class_id, p_new_section_id,
      p_new_roll_no, p_effective_date, 'active'
    )
    RETURNING * INTO created_segment;
  ELSE
    UPDATE enrollments
    SET class_id = p_new_class_id,
        section_id = p_new_section_id,
        roll_no = p_new_roll_no,
        exit_reason = COALESCE(p_exit_reason, 'Division changed'),
        updated_at = now()
    WHERE id = current_segment.id
    RETURNING * INTO created_segment;
  END IF;

  UPDATE students
  SET section_id = p_new_section_id, roll_no = p_new_roll_no, updated_at = now()
  WHERE id = p_student_id AND school_id = p_school_id;

  RETURN jsonb_build_object('success', true, 'closed_segment_id', current_segment.id, 'new_segment_id', created_segment.id);
END;
$$;

CREATE OR REPLACE FUNCTION withdraw_student_v2(
  p_school_id UUID,
  p_student_id UUID,
  p_leaving_date DATE,
  p_exit_reason TEXT,
  p_force BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  active_segment enrollments%ROWTYPE;
  unpaid_count INT := 0;
  unpaid_amount NUMERIC := 0;
  unreturned_books INT := 0;
  future_cancelled INT := 0;
  released_count INT := 0;
BEGIN
  IF current_setting('role', true) <> 'service_role'
     AND NOT has_school_role(p_school_id, ARRAY['admin','receptionist','admissions_officer']) THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;

  IF p_force AND current_setting('role', true) <> 'service_role'
     AND NOT has_school_role(p_school_id, ARRAY['admin']) THEN
    RAISE EXCEPTION 'Only an administrator can force withdrawal clearance';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM students WHERE id = p_student_id AND school_id = p_school_id) THEN
    RAISE EXCEPTION 'Student is not in this tenant';
  END IF;

  SELECT * INTO active_segment
  FROM enrollments
  WHERE school_id = p_school_id AND student_id = p_student_id
    AND status = 'active'
    AND effective_from <= p_leaving_date
    AND (effective_to IS NULL OR effective_to >= p_leaving_date)
  ORDER BY effective_from DESC LIMIT 1
  FOR UPDATE;

  IF active_segment.id IS NULL THEN
    RAISE EXCEPTION 'No enrollment is active on the leaving date';
  END IF;

  SELECT COUNT(*), COALESCE(SUM(total_amount), 0)
  INTO unpaid_count, unpaid_amount
  FROM invoices
  WHERE school_id = p_school_id AND student_id = p_student_id
    AND status IN ('unpaid','partial','overdue')
    AND due_date >= date_trunc('month', p_leaving_date)::date
    AND due_date < (date_trunc('month', p_leaving_date) + interval '1 month')::date;

  SELECT COUNT(*) INTO unreturned_books
  FROM book_issues
  WHERE school_id = p_school_id AND status IN ('issued','overdue')
    AND user_id IN (
      SELECT user_id FROM students WHERE id = p_student_id AND school_id = p_school_id
      UNION
      SELECT parent_id FROM student_parents WHERE student_id = p_student_id
    );

  IF NOT p_force AND (unpaid_count > 0 OR unreturned_books > 0) THEN
    RETURN jsonb_build_object(
      'success', false, 'requires_force', true,
      'unpaid_count', unpaid_count, 'unpaid_amount', unpaid_amount,
      'unreturned_books', unreturned_books
    );
  END IF;

  UPDATE enrollments
  SET effective_to = p_leaving_date, status = 'withdrawn',
      exit_reason = p_exit_reason, updated_at = now()
  WHERE id = active_segment.id;

  UPDATE students SET status = 'transferred', is_active = false, updated_at = now()
  WHERE id = p_student_id AND school_id = p_school_id;

  UPDATE invoices SET status = 'cancelled', updated_at = now()
  WHERE school_id = p_school_id AND student_id = p_student_id
    AND due_date > p_leaving_date AND status IN ('unpaid','overdue');
  GET DIAGNOSTICS future_cancelled = ROW_COUNT;

  WITH released AS (
    DELETE FROM student_bus_assignments
    WHERE student_id = p_student_id
      AND EXISTS (SELECT 1 FROM routes WHERE routes.id = student_bus_assignments.route_id AND routes.school_id = p_school_id)
    RETURNING 1
  )
  SELECT COUNT(*) INTO released_count FROM released;

  RETURN jsonb_build_object(
    'success', true, 'future_invoices_cancelled', future_cancelled,
    'transport_seats_released', released_count
  );
END;
$$;

CREATE OR REPLACE FUNCTION approve_institution_by_token(
  p_token TEXT,
  p_action TEXT DEFAULT 'approve'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_school schools%ROWTYPE;
  v_config JSONB;
  v_role_id UUID;
  v_membership_id UUID;
  v_user RECORD;
BEGIN
  SELECT * INTO v_school
  FROM schools
  WHERE config->>'approval_token' = p_token
  LIMIT 1
  FOR UPDATE;

  IF v_school.id IS NULL THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  v_config := COALESCE(v_school.config, '{}'::jsonb);

  IF p_action = 'approve' THEN
    v_config := v_config || jsonb_build_object(
      'status', 'approved',
      'approved_at', now()::text,
      'decided_by', 'arnavshesh@gmail.com'
    );

    UPDATE schools
    SET is_active = true,
        status = 'active',
        subdomain_slug = COALESCE(subdomain_slug, slug),
        config = v_config,
        updated_at = now()
    WHERE id = v_school.id;

    UPDATE users SET is_active = true, updated_at = now()
    WHERE school_id = v_school.id;

    SELECT id INTO v_role_id FROM roles WHERE name = 'admin' LIMIT 1;
    FOR v_user IN SELECT id, role FROM users WHERE school_id = v_school.id LOOP
      INSERT INTO memberships (user_id, school_id, status, is_default)
      VALUES (v_user.id, v_school.id, 'active', true)
      ON CONFLICT (user_id, school_id) DO UPDATE SET status = 'active', is_default = true
      RETURNING id INTO v_membership_id;

      IF v_role_id IS NOT NULL AND v_membership_id IS NOT NULL THEN
        INSERT INTO membership_roles (membership_id, role_id)
        VALUES (v_membership_id, COALESCE((SELECT id FROM roles WHERE name = v_user.role LIMIT 1), v_role_id))
        ON CONFLICT (membership_id, role_id) DO NOTHING;
      END IF;
    END LOOP;

    INSERT INTO tenant_configs (tenant_id) VALUES (v_school.id)
    ON CONFLICT (tenant_id) DO NOTHING;

    INSERT INTO academic_years (school_id, name, effective_from, effective_to, is_current)
    VALUES (v_school.id, COALESCE(v_school.academic_year, '2026-27'), DATE '2026-04-01', DATE '2027-03-31', true)
    ON CONFLICT (school_id, name) DO UPDATE SET is_current = true;

    RETURN jsonb_build_object(
      'found', true,
      'action', 'approved',
      'school_id', v_school.id,
      'school_name', v_school.name,
      'admin_name', COALESCE(v_config->>'admin_name', 'Administrator'),
      'admin_email', COALESCE(v_school.email, v_config->>'admin_email')
    );
  ELSE
    v_config := v_config || jsonb_build_object(
      'status', 'rejected',
      'rejected_at', now()::text,
      'decided_by', 'arnavshesh@gmail.com'
    );

    UPDATE schools
    SET is_active = false,
        status = 'rejected',
        config = v_config,
        updated_at = now()
    WHERE id = v_school.id;

    RETURN jsonb_build_object(
      'found', true,
      'action', 'rejected',
      'school_id', v_school.id,
      'school_name', v_school.name
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION get_institution_status_by_email(p_email TEXT)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT jsonb_build_object(
        'found', true,
        'schoolName', name,
        'isApproved', is_active,
        'status', CASE WHEN is_active THEN 'approved' ELSE COALESCE(config->>'status', 'pending_approval') END
      )
      FROM schools
      WHERE lower(email) = lower(trim(p_email))
      LIMIT 1
    ),
    jsonb_build_object('found', false, 'status', 'not_found')
  );
$$;

CREATE OR REPLACE FUNCTION get_school_branding_by_slug(p_slug TEXT)
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT (
    SELECT jsonb_build_object(
      'tenant_id', s.id,
      'school_name', s.name,
      'logo_url', s.logo_url,
      'theme_accent', COALESCE(s.accent_color, '#D4AF37'),
      'active_wings', COALESCE(tc.wings, '[]'::jsonb),
      'status', COALESCE(NULLIF(s.status, ''), NULLIF(s.config->>'status', ''), CASE WHEN s.is_active THEN 'active' ELSE 'pending' END)
    )
    FROM schools s
    LEFT JOIN tenant_configs tc ON tc.tenant_id = s.id
    WHERE lower(COALESCE(s.subdomain_slug, s.slug)) = lower(trim(p_slug))
    LIMIT 1
  );
$$;

CREATE OR REPLACE FUNCTION create_otp_challenge(
  p_identifier TEXT,
  p_otp_hash TEXT,
  p_salt TEXT,
  p_expires_at TIMESTAMPTZ,
  p_resend_after TIMESTAMPTZ
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO email_otps (email, otp_hash, salt, purpose, expires_at, resend_after, max_attempts)
  VALUES (lower(trim(p_identifier)), p_otp_hash, p_salt, 'login', p_expires_at, p_resend_after, 5);
END;
$$;

CREATE OR REPLACE FUNCTION get_latest_otp_challenge(p_identifier TEXT)
RETURNS TABLE (
  id UUID,
  otp_hash TEXT,
  salt TEXT,
  expires_at TIMESTAMPTZ,
  attempts_count INT,
  max_attempts INT
)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT id, otp_hash, salt, expires_at, attempts_count, max_attempts
  FROM email_otps
  WHERE lower(email) = lower(trim(p_identifier))
    AND is_consumed = false
  ORDER BY created_at DESC
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION finish_otp_challenge(p_id UUID, p_consumed BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE email_otps
  SET attempts_count = attempts_count + 1,
      is_consumed = CASE WHEN p_consumed THEN true ELSE is_consumed END,
      consumed_at = CASE WHEN p_consumed THEN now() ELSE consumed_at END
  WHERE id = p_id;
END;
$$;

REVOKE ALL ON FUNCTION transfer_student_division_v2(UUID, UUID, UUID, DATE, UUID, UUID, INT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION transfer_student_division_v2(UUID, UUID, UUID, DATE, UUID, UUID, INT, TEXT) TO authenticated, service_role;

REVOKE ALL ON FUNCTION withdraw_student_v2(UUID, UUID, DATE, TEXT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION withdraw_student_v2(UUID, UUID, DATE, TEXT, BOOLEAN) TO authenticated, service_role;

GRANT EXECUTE ON FUNCTION approve_institution_by_token(TEXT, TEXT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION get_institution_status_by_email(TEXT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION get_school_branding_by_slug(TEXT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION create_otp_challenge(TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION get_latest_otp_challenge(TEXT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION finish_otp_challenge(UUID, BOOLEAN) TO anon, authenticated, service_role;

-- 7. Institutional licensing fallback inside control_plane.verify_access
CREATE OR REPLACE FUNCTION control_plane.verify_access(
  p_email text,
  p_app_id text,
  p_device_fingerprint text,
  p_endpoint text,
  p_ip text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'control_plane', 'pg_temp'
AS $function$
DECLARE
    v_clean_email text;
    v_clean_app_id text;
    v_clean_device text;
    v_app record;
    v_license record;
    v_session record;
    v_active_count integer;
    v_inst_user_id uuid;
BEGIN
    v_clean_email := lower(trim(p_email));
    v_clean_app_id := trim(p_app_id);
    v_clean_device := trim(p_device_fingerprint);

    IF v_clean_email IS NULL OR v_clean_email = '' OR
       v_clean_app_id IS NULL OR v_clean_app_id = '' OR
       v_clean_device IS NULL OR v_clean_device = '' THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            NULL,
            coalesce(v_clean_email, ''),
            coalesce(v_clean_app_id, ''),
            p_endpoint,
            403,
            'Missing required parameters: email, app_id, or device_fingerprint',
            p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'Missing required parameters: email, app_id, or device_fingerprint',
            'plan', null
        );
    END IF;

    SELECT * INTO v_app
    FROM control_plane.apps
    WHERE id = v_clean_app_id;

    IF NOT FOUND THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            NULL, v_clean_email, v_clean_app_id, p_endpoint, 403, 'Application not recognized', p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'Application not recognized',
            'plan', null
        );
    END IF;

    IF NOT v_app.is_active THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            NULL, v_clean_email, v_clean_app_id, p_endpoint, 403, 'Application is inactive', p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'Application is inactive',
            'plan', null
        );
    END IF;

    SELECT * INTO v_license
    FROM control_plane.licenses
    WHERE email = v_clean_email
      AND app_id = v_clean_app_id;

    IF NOT FOUND AND v_clean_app_id = 'orbitus' THEN
        SELECT u.id INTO v_inst_user_id
        FROM public.users u
        JOIN public.schools s ON s.id = u.school_id
        WHERE lower(trim(u.email)) = v_clean_email
          AND u.is_active = true
          AND s.is_active = true
          AND COALESCE(s.status, 'active') = 'active'
        LIMIT 1;

        IF v_inst_user_id IS NULL THEN
            SELECT u.id INTO v_inst_user_id
            FROM public.users u
            JOIN public.memberships m ON m.user_id = u.id AND m.status = 'active'
            JOIN public.schools s ON s.id = m.school_id
            WHERE lower(trim(u.email)) = v_clean_email
              AND u.is_active = true
              AND s.is_active = true
              AND COALESCE(s.status, 'active') = 'active'
            LIMIT 1;
        END IF;

        IF v_inst_user_id IS NOT NULL THEN
            INSERT INTO control_plane.access_logs (
                user_id, email, app_id, endpoint, status_returned, reason, ip_address
            ) VALUES (
                v_inst_user_id, v_clean_email, v_clean_app_id, p_endpoint, 200, 'Institutional access granted', p_ip
            );

            RETURN jsonb_build_object(
                'allowed', true,
                'reason', 'Institutional access granted',
                'plan', 'institutional'
            );
        END IF;
    END IF;

    IF NOT FOUND THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            NULL, v_clean_email, v_clean_app_id, p_endpoint, 403, 'No license found for user and application', p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'No license found for user and application',
            'plan', null
        );
    END IF;

    IF v_license.status <> 'active' THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            v_license.user_id, v_clean_email, v_clean_app_id, p_endpoint, 403, 'License status is ' || v_license.status, p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'License status is ' || v_license.status,
            'plan', v_license.plan
        );
    END IF;

    IF v_license.expires_at IS NOT NULL AND v_license.expires_at < now() THEN
        INSERT INTO control_plane.access_logs (
            user_id, email, app_id, endpoint, status_returned, reason, ip_address
        ) VALUES (
            v_license.user_id, v_clean_email, v_clean_app_id, p_endpoint, 403, 'License has expired', p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'License has expired',
            'plan', v_license.plan
        );
    END IF;

    SELECT id, is_valid INTO v_session
    FROM control_plane.active_sessions
    WHERE license_id = v_license.id
      AND device_fingerprint = v_clean_device;

    IF FOUND THEN
        IF NOT v_session.is_valid THEN
            SELECT count(*) INTO v_active_count
            FROM control_plane.active_sessions
            WHERE license_id = v_license.id
              AND is_valid = true
              AND id <> v_session.id;

            IF v_active_count >= v_license.max_devices THEN
                WITH oldest_sessions AS (
                    SELECT id
                    FROM control_plane.active_sessions
                    WHERE license_id = v_license.id
                      AND is_valid = true
                      AND id <> v_session.id
                    ORDER BY last_seen_at ASC
                    LIMIT (v_active_count - v_license.max_devices + 1)
                )
                UPDATE control_plane.active_sessions
                SET is_valid = false
                WHERE id IN (SELECT id FROM oldest_sessions);
            END IF;
        END IF;

        UPDATE control_plane.active_sessions
        SET is_valid = true,
            last_seen_at = now(),
            ip_address = coalesce(p_ip, ip_address)
        WHERE id = v_session.id;
    ELSE
        SELECT count(*) INTO v_active_count
        FROM control_plane.active_sessions
        WHERE license_id = v_license.id
          AND is_valid = true;

        IF v_active_count >= v_license.max_devices THEN
            WITH oldest_sessions AS (
                SELECT id
                FROM control_plane.active_sessions
                WHERE license_id = v_license.id
                  AND is_valid = true
                ORDER BY last_seen_at ASC
                LIMIT (v_active_count - v_license.max_devices + 1)
            )
            UPDATE control_plane.active_sessions
            SET is_valid = false
            WHERE id IN (SELECT id FROM oldest_sessions);
        END IF;

        INSERT INTO control_plane.active_sessions (
            license_id,
            device_fingerprint,
            ip_address,
            last_seen_at,
            is_valid
        ) VALUES (
            v_license.id,
            v_clean_device,
            p_ip,
            now(),
            true
        )
        ON CONFLICT (license_id, device_fingerprint)
        DO UPDATE SET
            is_valid = true,
            last_seen_at = now(),
            ip_address = coalesce(EXCLUDED.ip_address, active_sessions.ip_address);
    END IF;

    INSERT INTO control_plane.access_logs (
        user_id,
        email,
        app_id,
        endpoint,
        status_returned,
        reason,
        ip_address
    ) VALUES (
        v_license.user_id,
        v_clean_email,
        v_clean_app_id,
        p_endpoint,
        200,
        'Access granted',
        p_ip
    );

    RETURN jsonb_build_object(
        'allowed', true,
        'reason', 'Access granted',
        'plan', v_license.plan
    );
EXCEPTION
    WHEN OTHERS THEN
        INSERT INTO control_plane.access_logs (
            user_id,
            email,
            app_id,
            endpoint,
            status_returned,
            reason,
            ip_address
        ) VALUES (
            NULL,
            coalesce(v_clean_email, p_email, 'unknown'),
            coalesce(v_clean_app_id, p_app_id, 'unknown'),
            p_endpoint,
            403,
            'Verification error: ' || SQLERRM,
            p_ip
        );

        RETURN jsonb_build_object(
            'allowed', false,
            'reason', 'Verification error occurred',
            'plan', null
        );
END;
$function$;
