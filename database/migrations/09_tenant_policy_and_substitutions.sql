CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE schools
  ADD COLUMN IF NOT EXISTS subdomain_slug TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';

UPDATE schools
SET subdomain_slug = slug
WHERE subdomain_slug IS NULL;

UPDATE schools
SET status = CASE
  WHEN COALESCE(config->>'status', '') IN ('pending', 'suspended', 'rejected') THEN config->>'status'
  WHEN is_active THEN 'active'
  ELSE 'pending'
END;

CREATE UNIQUE INDEX IF NOT EXISTS schools_subdomain_slug_unique
  ON schools (lower(subdomain_slug))
  WHERE subdomain_slug IS NOT NULL;

ALTER TABLE schools
  DROP CONSTRAINT IF EXISTS schools_subdomain_slug_format;
ALTER TABLE schools
  ADD CONSTRAINT schools_subdomain_slug_format
  CHECK (subdomain_slug ~ '^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$');

CREATE TABLE IF NOT EXISTS tenant_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL UNIQUE REFERENCES schools(id) ON DELETE CASCADE,
  wings JSONB NOT NULL DEFAULT '[]'::jsonb,
  rollover_time TIME NOT NULL DEFAULT '05:00',
  authority_rules JSONB NOT NULL DEFAULT '{
    "can_log_morning_absence":["principal","vp","hm","coordinator","receptionist"],
    "can_approve_leave":["principal","vp","hm"],
    "can_assign_substitutes":["principal","vp","hm","coordinator"],
    "can_unlock_sealed_register":["principal","vp"],
    "can_issue_tc":["principal","school_manager","admin"]
  }'::jsonb,
  substitution_rules JSONB NOT NULL DEFAULT '{
    "mode":"manual_free_list",
    "payroll_proxy_mode":"count_only"
  }'::jsonb,
  custom_schemas JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (jsonb_typeof(wings) = 'array'),
  CHECK (jsonb_typeof(authority_rules) = 'object'),
  CHECK (jsonb_typeof(substitution_rules) = 'object'),
  CHECK (jsonb_typeof(custom_schemas) = 'object')
);

INSERT INTO tenant_configs (tenant_id)
SELECT id FROM schools
ON CONFLICT (tenant_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS daily_rollover_runs (
  tenant_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  local_date DATE NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (tenant_id, local_date)
);

CREATE OR REPLACE FUNCTION ensure_daily_rollover(
  p_tenant_id UUID,
  p_local_date DATE
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO daily_rollover_runs (tenant_id, local_date)
  VALUES (p_tenant_id, p_local_date)
  ON CONFLICT (tenant_id, local_date) DO NOTHING;
  RETURN FOUND;
END;
$$;

ALTER TABLE students
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';

UPDATE students SET status = CASE WHEN is_active THEN 'active' ELSE 'alumni' END;

ALTER TABLE students
  DROP CONSTRAINT IF EXISTS students_status_allowed;
ALTER TABLE students
  ADD CONSTRAINT students_status_allowed
  CHECK (status IN ('active', 'transferred', 'alumni'));

ALTER TABLE enrollments
  DROP CONSTRAINT IF EXISTS enrollments_status_check;
ALTER TABLE enrollments
  ADD CONSTRAINT enrollments_status_check
  CHECK (status IN ('active','promoted','repeated','graduated','section_changed','withdrawn','completed'));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'enrollments_no_overlapping_segments'
  ) THEN
    ALTER TABLE enrollments
      ADD CONSTRAINT enrollments_no_overlapping_segments
      EXCLUDE USING gist (
        student_id WITH =,
        academic_year_id WITH =,
        daterange(effective_from, COALESCE(effective_to, 'infinity'::date), '[]') WITH &&
      );
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS enrollments_active_roll_unique
  ON enrollments (school_id, academic_year_id, class_id, section_id, roll_no)
  WHERE status = 'active' AND roll_no IS NOT NULL;

ALTER TABLE leave_requests
  ADD COLUMN IF NOT EXISTS from_period INT,
  ADD COLUMN IF NOT EXISTS to_period INT;

ALTER TABLE leave_requests
  DROP CONSTRAINT IF EXISTS leave_requests_period_range;
ALTER TABLE leave_requests
  ADD CONSTRAINT leave_requests_period_range
  CHECK (
    (from_period IS NULL AND to_period IS NULL)
    OR (from_period > 0 AND to_period >= from_period)
  );

CREATE TABLE IF NOT EXISTS staff_absences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  employee_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  absence_date DATE NOT NULL,
  from_period INT,
  to_period INT,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','returned','cancelled')),
  logged_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (school_id, employee_user_id, absence_date),
  CHECK (
    (from_period IS NULL AND to_period IS NULL)
    OR (from_period > 0 AND to_period >= from_period)
  )
);

CREATE TABLE IF NOT EXISTS substitutions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  timetable_slot_id UUID REFERENCES timetable_slots(id) ON DELETE SET NULL,
  substitution_date DATE NOT NULL,
  period_no INT NOT NULL CHECK (period_no > 0),
  section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  absent_teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
  substitute_teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
  assignment_type TEXT CHECK (assignment_type IN ('teacher','COMBINED_CLASS','LIBRARY_STUDY')),
  admin_note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','assigned','completed','void')),
  assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (
    (assignment_type = 'teacher' AND substitute_teacher_id IS NOT NULL)
    OR (assignment_type IN ('COMBINED_CLASS','LIBRARY_STUDY') AND substitute_teacher_id IS NULL)
    OR (assignment_type IS NULL AND substitute_teacher_id IS NULL)
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS substitutions_teacher_period_unique
  ON substitutions (school_id, substitution_date, period_no, substitute_teacher_id)
  WHERE substitute_teacher_id IS NOT NULL AND status IN ('assigned','completed');

CREATE UNIQUE INDEX IF NOT EXISTS substitutions_section_period_unique
  ON substitutions (school_id, substitution_date, period_no, section_id)
  WHERE status IN ('open','assigned','completed');

CREATE INDEX IF NOT EXISTS substitutions_open_queue
  ON substitutions (school_id, substitution_date, period_no)
  WHERE status = 'open';

ALTER TABLE tenant_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_rollover_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_absences ENABLE ROW LEVEL SECURITY;
ALTER TABLE substitutions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_read_tenant_configs ON tenant_configs;
CREATE POLICY tenant_read_tenant_configs ON tenant_configs
  FOR SELECT USING (has_school_access(tenant_id));

DROP POLICY IF EXISTS tenant_read_daily_rollover_runs ON daily_rollover_runs;
CREATE POLICY tenant_read_daily_rollover_runs ON daily_rollover_runs
  FOR SELECT USING (has_school_access(tenant_id));

DROP POLICY IF EXISTS tenant_read_staff_absences ON staff_absences;
CREATE POLICY tenant_read_staff_absences ON staff_absences
  FOR SELECT USING (has_school_access(school_id));

DROP POLICY IF EXISTS tenant_read_substitutions ON substitutions;
CREATE POLICY tenant_read_substitutions ON substitutions
  FOR SELECT USING (has_school_access(school_id));

CREATE OR REPLACE FUNCTION get_enrollment_roster(
  p_school_id UUID,
  p_section_id UUID,
  p_target_date DATE
)
RETURNS TABLE (
  student_id UUID,
  full_name TEXT,
  roll_no INT,
  section_id UUID,
  enrollment_status TEXT
)
LANGUAGE sql
STABLE
AS $$
  SELECT s.id, s.full_name, COALESCE(e.roll_no, s.roll_no), e.section_id, e.status
  FROM enrollments e
  JOIN students s ON s.id = e.student_id AND s.school_id = e.school_id
  WHERE e.school_id = p_school_id
    AND e.section_id = p_section_id
    AND e.effective_from <= p_target_date
    AND (e.effective_to IS NULL OR e.effective_to >= p_target_date)
    AND s.status = 'active'
  ORDER BY COALESCE(e.roll_no, s.roll_no), s.full_name;
$$;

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
    AND effective_from < p_effective_date
    AND (effective_to IS NULL OR effective_to >= p_effective_date)
  ORDER BY effective_from DESC
  LIMIT 1
  FOR UPDATE;

  IF current_segment.id IS NULL THEN
    RAISE EXCEPTION 'No enrollment is active on the effective date';
  END IF;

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

CREATE OR REPLACE FUNCTION promote_student_batch(
  p_school_id UUID,
  p_from_year_id UUID,
  p_to_year_id UUID,
  p_effective_date DATE,
  p_final_grade INT,
  p_repeat_student_ids UUID[] DEFAULT '{}'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  source_record RECORD;
  destination_class UUID;
  destination_section UUID;
  next_roll INT;
  promoted_count INT := 0;
  repeated_count INT := 0;
  graduated_count INT := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM academic_years WHERE id = p_from_year_id AND school_id = p_school_id)
    OR NOT EXISTS (SELECT 1 FROM academic_years WHERE id = p_to_year_id AND school_id = p_school_id)
  THEN
    RAISE EXCEPTION 'Academic year does not belong to tenant';
  END IF;

  FOR source_record IN
    SELECT e.*, c.grade_num, sec.name AS section_name
    FROM enrollments e
    JOIN classes c ON c.id = e.class_id AND c.school_id = p_school_id
    JOIN sections sec ON sec.id = e.section_id AND sec.school_id = p_school_id
    WHERE e.school_id = p_school_id AND e.academic_year_id = p_from_year_id
      AND e.status = 'active' AND e.effective_to IS NULL
    FOR UPDATE
  LOOP
    IF source_record.grade_num = p_final_grade
       AND NOT (source_record.student_id = ANY(COALESCE(p_repeat_student_ids, '{}'))) THEN
      UPDATE enrollments SET effective_to = p_effective_date - 1, status = 'graduated', updated_at = now()
      WHERE id = source_record.id;
      UPDATE students SET status = 'alumni', is_active = false, updated_at = now()
      WHERE id = source_record.student_id AND school_id = p_school_id;
      graduated_count := graduated_count + 1;
      CONTINUE;
    END IF;

    IF source_record.student_id = ANY(COALESCE(p_repeat_student_ids, '{}')) THEN
      destination_class := source_record.class_id;
      repeated_count := repeated_count + 1;
    ELSE
      SELECT id INTO destination_class FROM classes
      WHERE school_id = p_school_id AND grade_num = source_record.grade_num + 1
      ORDER BY id LIMIT 1;
      IF destination_class IS NULL THEN
        RAISE EXCEPTION 'No next-grade class exists for student %', source_record.student_id;
      END IF;
      promoted_count := promoted_count + 1;
    END IF;

    SELECT id INTO destination_section FROM sections
    WHERE school_id = p_school_id AND class_id = destination_class AND name = source_record.section_name
    ORDER BY id LIMIT 1;
    IF destination_section IS NULL THEN
      SELECT id INTO destination_section FROM sections
      WHERE school_id = p_school_id AND class_id = destination_class ORDER BY name, id LIMIT 1;
    END IF;
    IF destination_section IS NULL THEN
      RAISE EXCEPTION 'No destination section exists for student %', source_record.student_id;
    END IF;

    SELECT COALESCE(MAX(roll_no), 0) + 1 INTO next_roll FROM enrollments
    WHERE school_id = p_school_id AND academic_year_id = p_to_year_id
      AND class_id = destination_class AND section_id = destination_section AND status = 'active';

    UPDATE enrollments SET effective_to = p_effective_date - 1,
      status = CASE WHEN source_record.student_id = ANY(COALESCE(p_repeat_student_ids, '{}')) THEN 'repeated' ELSE 'promoted' END,
      updated_at = now()
    WHERE id = source_record.id;

    INSERT INTO enrollments (
      school_id, student_id, academic_year_id, class_id, section_id,
      roll_no, effective_from, status
    ) VALUES (
      p_school_id, source_record.student_id, p_to_year_id,
      destination_class, destination_section, next_roll, p_effective_date, 'active'
    );
    UPDATE students SET status = 'active', is_active = true,
      section_id = destination_section, roll_no = next_roll, updated_at = now()
    WHERE id = source_record.student_id AND school_id = p_school_id;
  END LOOP;

  RETURN jsonb_build_object(
    'promoted', promoted_count, 'repeated', repeated_count, 'graduated', graduated_count
  );
END;
$$;

CREATE OR REPLACE FUNCTION shuffle_student_sections(
  p_school_id UUID,
  p_academic_year_id UUID,
  p_effective_date DATE,
  p_assignments JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  assignment_count INT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM academic_years WHERE id = p_academic_year_id AND school_id = p_school_id)
    OR jsonb_typeof(p_assignments) <> 'array'
    OR jsonb_array_length(p_assignments) = 0
  THEN
    RAISE EXCEPTION 'Invalid academic year or empty assignments';
  END IF;

  SELECT COUNT(*) INTO assignment_count FROM jsonb_array_elements(p_assignments);
  IF assignment_count <> (
    SELECT COUNT(DISTINCT value->>'student_id') FROM jsonb_array_elements(p_assignments)
  ) THEN
    RAISE EXCEPTION 'A student may only appear once in the shuffle';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_assignments) a
    LEFT JOIN sections sec ON sec.id = (a->>'section_id')::uuid AND sec.school_id = p_school_id
    WHERE sec.id IS NULL
  ) THEN
    RAISE EXCEPTION 'A target section does not belong to this school';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_assignments) a
    WHERE NOT EXISTS (
      SELECT 1 FROM enrollments e
      WHERE e.school_id = p_school_id
        AND e.student_id = (a->>'student_id')::uuid
        AND e.academic_year_id = p_academic_year_id
        AND e.status = 'active'
        AND e.effective_from <= p_effective_date
        AND (e.effective_to IS NULL OR e.effective_to >= p_effective_date)
    )
  ) THEN
    RAISE EXCEPTION 'Every student must have an active enrollment on the shuffle date';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM enrollments e
    WHERE e.school_id = p_school_id
      AND e.academic_year_id = p_academic_year_id
      AND e.section_id IN (
        SELECT (a->>'section_id')::uuid FROM jsonb_array_elements(p_assignments) a
      )
      AND e.status = 'active'
      AND e.effective_from <= p_effective_date
      AND (e.effective_to IS NULL OR e.effective_to >= p_effective_date)
      AND e.student_id NOT IN (
        SELECT (a->>'student_id')::uuid FROM jsonb_array_elements(p_assignments) a
      )
  ) THEN
    RAISE EXCEPTION 'Include every currently enrolled student in each target section';
  END IF;

  IF EXISTS (
    SELECT 1 FROM enrollments e
    JOIN jsonb_array_elements(p_assignments) a
      ON e.student_id = (a->>'student_id')::uuid
    WHERE e.school_id = p_school_id
      AND e.academic_year_id = p_academic_year_id
      AND e.status = 'active'
      AND e.effective_from >= p_effective_date
  ) THEN
    RAISE EXCEPTION 'Shuffle date must follow the start of each current enrollment';
  END IF;

  UPDATE enrollments e
  SET effective_to = p_effective_date - 1,
      status = 'section_changed',
      exit_reason = 'Section shuffle',
      updated_at = now()
  FROM jsonb_array_elements(p_assignments) a
  WHERE e.school_id = p_school_id
    AND e.student_id = (a->>'student_id')::uuid
    AND e.academic_year_id = p_academic_year_id
    AND e.status = 'active'
    AND e.effective_from < p_effective_date
    AND (e.effective_to IS NULL OR e.effective_to >= p_effective_date);

  INSERT INTO enrollments (
    school_id, student_id, academic_year_id, class_id, section_id,
    roll_no, effective_from, status
  )
  SELECT
    p_school_id,
    (a->>'student_id')::uuid,
    p_academic_year_id,
    sec.class_id,
    sec.id,
    row_number() OVER (PARTITION BY sec.id ORDER BY (a->>'student_id')::uuid)::int,
    p_effective_date,
    'active'
  FROM jsonb_array_elements(p_assignments) a
  JOIN sections sec ON sec.id = (a->>'section_id')::uuid AND sec.school_id = p_school_id;

  UPDATE students s
  SET section_id = e.section_id, roll_no = e.roll_no, updated_at = now()
  FROM enrollments e
  JOIN jsonb_array_elements(p_assignments) a
    ON e.student_id = (a->>'student_id')::uuid
  WHERE s.id = e.student_id
    AND s.school_id = p_school_id
    AND e.school_id = p_school_id
    AND e.academic_year_id = p_academic_year_id
    AND e.effective_from = p_effective_date
    AND e.status = 'active';

  RETURN jsonb_build_object('success', true, 'students_shuffled', assignment_count);
END;
$$;

REVOKE ALL ON FUNCTION ensure_daily_rollover(UUID, DATE) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION transfer_student_division(UUID, UUID, DATE, UUID, UUID, INT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION withdraw_student(UUID, DATE, TEXT, BOOLEAN) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION transfer_student_division_v2(UUID, UUID, UUID, DATE, UUID, UUID, INT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION withdraw_student_v2(UUID, UUID, DATE, TEXT, BOOLEAN) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION promote_student_batch(UUID, UUID, UUID, DATE, INT, UUID[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION shuffle_student_sections(UUID, UUID, DATE, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION ensure_daily_rollover(UUID, DATE) TO service_role;
GRANT EXECUTE ON FUNCTION transfer_student_division_v2(UUID, UUID, UUID, DATE, UUID, UUID, INT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION withdraw_student_v2(UUID, UUID, DATE, TEXT, BOOLEAN) TO service_role;
GRANT EXECUTE ON FUNCTION promote_student_batch(UUID, UUID, UUID, DATE, INT, UUID[]) TO service_role;
GRANT EXECUTE ON FUNCTION shuffle_student_sections(UUID, UUID, DATE, JSONB) TO service_role;
