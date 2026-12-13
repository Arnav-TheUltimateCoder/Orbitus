CREATE TABLE IF NOT EXISTS academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id, name)
);

CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
  roll_no INT,
  effective_from DATE NOT NULL,
  effective_to DATE,
  exit_reason TEXT,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','section_changed','withdrawn','promoted','completed')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student_year
  ON enrollments(student_id, academic_year_id, effective_from, effective_to);
CREATE INDEX IF NOT EXISTS idx_enrollments_roster
  ON enrollments(school_id, section_id, effective_from, effective_to);
CREATE UNIQUE INDEX IF NOT EXISTS idx_enrollments_segment_unique
  ON enrollments(student_id, academic_year_id, effective_from);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_read_enrollments ON enrollments;
CREATE POLICY tenant_read_enrollments ON enrollments
  FOR SELECT USING (has_school_access(school_id));

DO $$
DECLARE
  school_record RECORD;
  year_record RECORD;
BEGIN
  FOR school_record IN SELECT id, academic_year FROM schools LOOP
    INSERT INTO academic_years (
      school_id, name, effective_from, effective_to, is_current
    )
    SELECT
      school_record.id,
      COALESCE(school_record.academic_year, '2026-27'),
      CURRENT_DATE,
      (DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' - INTERVAL '1 day')::date,
      true
    ON CONFLICT (school_id, name) DO UPDATE SET is_current = true
    RETURNING id INTO year_record;

    IF year_record.id IS NULL THEN
      SELECT id INTO year_record
      FROM academic_years
      WHERE school_id = school_record.id
        AND name = COALESCE(school_record.academic_year, '2026-27')
      LIMIT 1;
    END IF;

    INSERT INTO enrollments (
      school_id, student_id, academic_year_id, class_id, section_id,
      roll_no, effective_from, effective_to, status
    )
    SELECT
      s.school_id,
      s.id,
      year_record.id,
      sec.class_id,
      s.section_id,
      s.roll_no,
      year_record.effective_from,
      NULL,
      'active'
    FROM students s
    LEFT JOIN sections sec ON sec.id = s.section_id
    WHERE s.school_id = school_record.id
    ON CONFLICT DO NOTHING;
  END LOOP;
END $$;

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
  SELECT
    s.id,
    s.full_name,
    COALESCE(e.roll_no, s.roll_no),
    e.section_id,
    e.status
  FROM enrollments e
  JOIN students s ON s.id = e.student_id
  WHERE e.school_id = p_school_id
    AND e.section_id = p_section_id
    AND e.effective_from <= p_target_date
    AND (e.effective_to IS NULL OR e.effective_to >= p_target_date)
  ORDER BY COALESCE(e.roll_no, s.roll_no), s.full_name;
$$;

CREATE OR REPLACE FUNCTION transfer_student_division(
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
AS $$
DECLARE
  active_segment enrollments%ROWTYPE;
  new_segment enrollments%ROWTYPE;
  close_date DATE := p_effective_date - 1;
BEGIN
  SELECT *
  INTO active_segment
  FROM enrollments
  WHERE student_id = p_student_id
    AND academic_year_id = p_academic_year_id
    AND status = 'active'
    AND effective_to IS NULL
  ORDER BY effective_from DESC
  LIMIT 1
  FOR UPDATE;

  IF active_segment.id IS NULL THEN
    RAISE EXCEPTION 'No active enrollment segment found';
  END IF;

  UPDATE enrollments
  SET effective_to = close_date,
      status = 'section_changed',
      exit_reason = COALESCE(p_exit_reason, 'Division changed'),
      updated_at = now()
  WHERE id = active_segment.id;

  INSERT INTO enrollments (
    school_id,
    student_id,
    academic_year_id,
    class_id,
    section_id,
    roll_no,
    effective_from,
    effective_to,
    status
  )
  VALUES (
    active_segment.school_id,
    p_student_id,
    p_academic_year_id,
    p_new_class_id,
    p_new_section_id,
    p_new_roll_no,
    p_effective_date,
    NULL,
    'active'
  )
  RETURNING * INTO new_segment;

  UPDATE students
  SET section_id = p_new_section_id,
      roll_no = p_new_roll_no,
      updated_at = now()
  WHERE id = p_student_id;

  RETURN jsonb_build_object(
    'success', true,
    'closed_segment_id', active_segment.id,
    'new_segment_id', new_segment.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION withdraw_student(
  p_student_id UUID,
  p_leaving_date DATE,
  p_exit_reason TEXT,
  p_force BOOLEAN DEFAULT false
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  enrollment_record enrollments%ROWTYPE;
  unpaid_count INT := 0;
  unpaid_amount NUMERIC := 0;
  unreturned_books INT := 0;
  transport_released INT := 0;
BEGIN
  SELECT COUNT(*), COALESCE(SUM(total_amount), 0)
  INTO unpaid_count, unpaid_amount
  FROM invoices
  WHERE student_id = p_student_id
    AND status IN ('unpaid','partial','overdue')
    AND due_date IS NOT NULL
    AND due_date >= DATE_TRUNC('month', p_leaving_date)::date
    AND due_date <= (DATE_TRUNC('month', p_leaving_date) + INTERVAL '1 month' - INTERVAL '1 day')::date;

  SELECT COUNT(*)
  INTO unreturned_books
  FROM book_issues bi
  WHERE bi.school_id = (
      SELECT school_id FROM students WHERE id = p_student_id
    )
    AND bi.status IN ('issued','overdue')
    AND (
      bi.user_id = (SELECT user_id FROM students WHERE id = p_student_id)
      OR EXISTS (
        SELECT 1
        FROM student_parents sp
        WHERE sp.student_id = p_student_id
          AND sp.parent_id = bi.user_id
      )
    );

  IF NOT p_force AND (unpaid_count > 0 OR unreturned_books > 0) THEN
    RETURN jsonb_build_object(
      'success', false,
      'requires_force', true,
      'unpaid_count', unpaid_count,
      'unpaid_amount', unpaid_amount,
      'unreturned_books', unreturned_books
    );
  END IF;

  UPDATE enrollments
  SET effective_to = p_leaving_date,
      status = 'withdrawn',
      exit_reason = p_exit_reason,
      updated_at = now()
  WHERE student_id = p_student_id
    AND status = 'active'
    AND effective_to IS NULL;

  SELECT COUNT(*) INTO unpaid_count
  FROM enrollments
  WHERE student_id = p_student_id
    AND status = 'withdrawn';

  UPDATE students
  SET status = 'transferred',
      updated_at = now()
  WHERE id = p_student_id;

  UPDATE invoices
  SET status = 'cancelled',
      updated_at = now()
  WHERE student_id = p_student_id
    AND due_date > p_leaving_date
    AND status IN ('unpaid','partial','overdue');

  WITH released AS (
    DELETE FROM student_bus_assignments
    WHERE student_id = p_student_id
    RETURNING 1
  )
  SELECT COUNT(*) INTO transport_released FROM released;

  RETURN jsonb_build_object(
    'success', true,
    'withdrawn_segments', unpaid_count,
    'future_invoices_cancelled', (
      SELECT COUNT(*)
      FROM invoices
      WHERE student_id = p_student_id
        AND status = 'cancelled'
    ),
    'transport_seats_released', transport_released
  );
END;
$$;

CREATE OR REPLACE FUNCTION get_student_academic_summary(
  p_student_id UUID,
  p_academic_year_id UUID
)
RETURNS JSONB
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'segments', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'segment_id', id,
        'class_id', class_id,
        'section_id', section_id,
        'roll_no', roll_no,
        'effective_from', effective_from,
        'effective_to', effective_to,
        'status', status
      ) ORDER BY effective_from), '[]'::jsonb)
      FROM enrollments
      WHERE student_id = p_student_id
        AND academic_year_id = p_academic_year_id
    ),
    'attendance', (
      SELECT jsonb_build_object(
        'present', COUNT(*) FILTER (WHERE status = 'present'),
        'absent', COUNT(*) FILTER (WHERE status = 'absent'),
        'late', COUNT(*) FILTER (WHERE status = 'late')
      )
      FROM attendance
      WHERE student_id = p_student_id
        AND session_date >= (
          SELECT effective_from
          FROM enrollments
          WHERE student_id = p_student_id
            AND academic_year_id = p_academic_year_id
          ORDER BY effective_from
          LIMIT 1
        )
        AND session_date <= COALESCE((
          SELECT effective_to
          FROM enrollments
          WHERE student_id = p_student_id
            AND academic_year_id = p_academic_year_id
          ORDER BY effective_to DESC NULLS FIRST
          LIMIT 1
        ), CURRENT_DATE)
    )
  );
$$;
