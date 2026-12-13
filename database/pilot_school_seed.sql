-- Pilot School Tenant Seed: St. Xavier's Model Academy
-- Run after migrations 01 through 10 in Supabase SQL Editor.
-- Default test password for all 8 pilot accounts: OrbitusPilot!2026

INSERT INTO public.schools (id, name, slug, subdomain_slug, board, city, email, academic_year, is_active, status)
VALUES (
  '44444444-4444-4444-8444-444444444444',
  'St. Xavier''s Model Academy',
  'st-xaviers-pilot',
  'st-xaviers-pilot',
  'CBSE',
  'Bengaluru',
  'admin@pilot.orbitus.study',
  '2026-27',
  true,
  'active'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  subdomain_slug = EXCLUDED.subdomain_slug,
  academic_year = EXCLUDED.academic_year,
  is_active = true,
  status = 'active';

INSERT INTO public.tenant_configs (tenant_id)
VALUES ('44444444-4444-4444-8444-444444444444')
ON CONFLICT (tenant_id) DO NOTHING;

INSERT INTO public.academic_years (id, school_id, name, effective_from, effective_to, is_current)
VALUES (
  '44444444-0001-4000-8000-000000000001',
  '44444444-4444-4444-8444-444444444444',
  '2026-27',
  DATE '2026-04-01',
  DATE '2027-03-31',
  true
)
ON CONFLICT (school_id, name) DO UPDATE SET is_current = true;

WITH staff_seed(id, email, full_name, role_name) AS (
  VALUES
    ('44444444-0000-4000-8000-000000000001'::uuid, 'admin@pilot.orbitus.study', 'Dr. Kavita Rao', 'admin'),
    ('44444444-0000-4000-8000-000000000002'::uuid, 'teacher@pilot.orbitus.study', 'Prof. Sandeep Verma', 'teacher'),
    ('44444444-0000-4000-8000-000000000003'::uuid, 'reception@pilot.orbitus.study', 'Meenakshi Iyer', 'receptionist'),
    ('44444444-0000-4000-8000-000000000004'::uuid, 'admissions@pilot.orbitus.study', 'Rohan Kulkarni', 'admissions_officer'),
    ('44444444-0000-4000-8000-000000000005'::uuid, 'accounts@pilot.orbitus.study', 'Neha Kapoor', 'accountant'),
    ('44444444-0000-4000-8000-000000000006'::uuid, 'student@pilot.orbitus.study', 'Ananya Nair', 'student'),
    ('44444444-0000-4000-8000-000000000007'::uuid, 'parent@pilot.orbitus.study', 'Suresh Nair', 'parent'),
    ('44444444-0000-4000-8000-000000000008'::uuid, 'driver@pilot.orbitus.study', 'Mahesh Gowda', 'driver')
)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
SELECT
  '00000000-0000-0000-0000-000000000000'::uuid,
  s.id,
  'authenticated',
  'authenticated',
  s.email,
  extensions.crypt('OrbitusPilot!2026', extensions.gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object(
    'provider', 'email',
    'providers', jsonb_build_array('email'),
    'role', s.role_name,
    'school_id', '44444444-4444-4444-8444-444444444444',
    'tenant_id', '44444444-4444-4444-8444-444444444444'
  ),
  jsonb_build_object('full_name', s.full_name, 'role', s.role_name, 'school_id', '44444444-4444-4444-8444-444444444444'),
  timezone('utc', now()),
  timezone('utc', now()),
  '', '', '', ''
FROM staff_seed s
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_app_meta_data = EXCLUDED.raw_app_meta_data,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  updated_at = timezone('utc', now());

WITH staff_seed(id, email, full_name, role_name) AS (
  VALUES
    ('44444444-0000-4000-8000-000000000001'::uuid, 'admin@pilot.orbitus.study', 'Dr. Kavita Rao', 'admin'),
    ('44444444-0000-4000-8000-000000000002'::uuid, 'teacher@pilot.orbitus.study', 'Prof. Sandeep Verma', 'teacher'),
    ('44444444-0000-4000-8000-000000000003'::uuid, 'reception@pilot.orbitus.study', 'Meenakshi Iyer', 'receptionist'),
    ('44444444-0000-4000-8000-000000000004'::uuid, 'admissions@pilot.orbitus.study', 'Rohan Kulkarni', 'admissions_officer'),
    ('44444444-0000-4000-8000-000000000005'::uuid, 'accounts@pilot.orbitus.study', 'Neha Kapoor', 'accountant'),
    ('44444444-0000-4000-8000-000000000006'::uuid, 'student@pilot.orbitus.study', 'Ananya Nair', 'student'),
    ('44444444-0000-4000-8000-000000000007'::uuid, 'parent@pilot.orbitus.study', 'Suresh Nair', 'parent'),
    ('44444444-0000-4000-8000-000000000008'::uuid, 'driver@pilot.orbitus.study', 'Mahesh Gowda', 'driver')
)
INSERT INTO auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
SELECT
  s.id,
  s.id,
  s.id::text,
  jsonb_build_object('sub', s.id::text, 'email', s.email),
  'email',
  timezone('utc', now()),
  timezone('utc', now()),
  timezone('utc', now())
FROM staff_seed s
ON CONFLICT (provider_id, provider) DO UPDATE SET
  identity_data = EXCLUDED.identity_data,
  updated_at = timezone('utc', now());

WITH staff_seed(id, email, full_name, role_name) AS (
  VALUES
    ('44444444-0000-4000-8000-000000000001'::uuid, 'admin@pilot.orbitus.study', 'Dr. Kavita Rao', 'admin'),
    ('44444444-0000-4000-8000-000000000002'::uuid, 'teacher@pilot.orbitus.study', 'Prof. Sandeep Verma', 'teacher'),
    ('44444444-0000-4000-8000-000000000003'::uuid, 'reception@pilot.orbitus.study', 'Meenakshi Iyer', 'receptionist'),
    ('44444444-0000-4000-8000-000000000004'::uuid, 'admissions@pilot.orbitus.study', 'Rohan Kulkarni', 'admissions_officer'),
    ('44444444-0000-4000-8000-000000000005'::uuid, 'accounts@pilot.orbitus.study', 'Neha Kapoor', 'accountant'),
    ('44444444-0000-4000-8000-000000000006'::uuid, 'student@pilot.orbitus.study', 'Ananya Nair', 'student'),
    ('44444444-0000-4000-8000-000000000007'::uuid, 'parent@pilot.orbitus.study', 'Suresh Nair', 'parent'),
    ('44444444-0000-4000-8000-000000000008'::uuid, 'driver@pilot.orbitus.study', 'Mahesh Gowda', 'driver')
)
INSERT INTO public.users (id, auth_id, school_id, role, email, full_name, is_active)
SELECT
  s.id, s.id, '44444444-4444-4444-8444-444444444444'::uuid, s.role_name, s.email, s.full_name, true
FROM staff_seed s
ON CONFLICT (id) DO UPDATE SET
  auth_id = EXCLUDED.auth_id,
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  is_active = true;

INSERT INTO public.memberships (user_id, school_id, status, is_default)
SELECT u.id, '44444444-4444-4444-8444-444444444444'::uuid, 'active', true
FROM public.users u
WHERE u.school_id = '44444444-4444-4444-8444-444444444444'::uuid
ON CONFLICT (user_id, school_id) DO UPDATE SET status = 'active', is_default = true;

INSERT INTO public.membership_roles (membership_id, role_id)
SELECT m.id, r.id
FROM public.memberships m
JOIN public.users u ON u.id = m.user_id
JOIN public.roles r ON r.name = u.role
WHERE m.school_id = '44444444-4444-4444-8444-444444444444'::uuid
ON CONFLICT (membership_id, role_id) DO NOTHING;

INSERT INTO public.classes (id, school_id, name, grade_num)
VALUES
  ('44444444-0002-4000-8000-000000000009', '44444444-4444-4444-8444-444444444444', 'Grade 9', 9),
  ('44444444-0002-4000-8000-000000000010', '44444444-4444-4444-8444-444444444444', 'Grade 10', 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sections (id, school_id, class_id, name, class_teacher_id, room, capacity)
VALUES
  ('44444444-0003-4000-8000-00000000009a', '44444444-4444-4444-8444-444444444444', '44444444-0002-4000-8000-000000000009', 'A', '44444444-0000-4000-8000-000000000002', 'Room 201', 40),
  ('44444444-0003-4000-8000-00000000009b', '44444444-4444-4444-8444-444444444444', '44444444-0002-4000-8000-000000000009', 'B', '44444444-0000-4000-8000-000000000002', 'Room 202', 40),
  ('44444444-0003-4000-8000-00000000010a', '44444444-4444-4444-8444-444444444444', '44444444-0002-4000-8000-000000000010', 'A', '44444444-0000-4000-8000-000000000002', 'Room 301', 40)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.subjects (id, school_id, name, code, subject_type)
VALUES
  ('44444444-0004-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', 'Mathematics', 'MATH-09', 'core'),
  ('44444444-0004-4000-8000-000000000002', '44444444-4444-4444-8444-444444444444', 'Physics', 'PHYS-09', 'core'),
  ('44444444-0004-4000-8000-000000000003', '44444444-4444-4444-8444-444444444444', 'English Literature', 'ENG-09', 'core')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.students (id, school_id, user_id, admission_no, full_name, gender, section_id, roll_no, blood_group, is_active, status)
VALUES
  ('44444444-0005-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', '44444444-0000-4000-8000-000000000006', 'SXMA-2026-001', 'Ananya Nair', 'female', '44444444-0003-4000-8000-00000000009a', 1, 'O+', true, 'active'),
  ('44444444-0005-4000-8000-000000000002', '44444444-4444-4444-8444-444444444444', NULL, 'SXMA-2026-002', 'Kabir Sharma', 'male', '44444444-0003-4000-8000-00000000009a', 2, 'B+', true, 'active'),
  ('44444444-0005-4000-8000-000000000003', '44444444-4444-4444-8444-444444444444', NULL, 'SXMA-2026-003', 'Diya Menon', 'female', '44444444-0003-4000-8000-00000000010a', 1, 'A+', true, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.student_parents (id, student_id, parent_id, relation, is_primary)
VALUES (
  '44444444-0006-4000-8000-000000000001',
  '44444444-0005-4000-8000-000000000001',
  '44444444-0000-4000-8000-000000000007',
  'father',
  true
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.enrollments (id, school_id, student_id, academic_year_id, class_id, section_id, roll_no, effective_from, effective_to, status)
VALUES
  ('44444444-0007-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', '44444444-0005-4000-8000-000000000001', '44444444-0001-4000-8000-000000000001', '44444444-0002-4000-8000-000000000009', '44444444-0003-4000-8000-00000000009a', 1, DATE '2026-04-01', NULL, 'active'),
  ('44444444-0007-4000-8000-000000000002', '44444444-4444-4444-8444-444444444444', '44444444-0005-4000-8000-000000000002', '44444444-0001-4000-8000-000000000001', '44444444-0002-4000-8000-000000000009', '44444444-0003-4000-8000-00000000009a', 2, DATE '2026-04-01', NULL, 'active'),
  ('44444444-0007-4000-8000-000000000003', '44444444-4444-4444-8444-444444444444', '44444444-0005-4000-8000-000000000003', '44444444-0001-4000-8000-000000000001', '44444444-0002-4000-8000-000000000010', '44444444-0003-4000-8000-00000000010a', 1, DATE '2026-04-01', NULL, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.buses (id, school_id, bus_number, capacity, is_active)
VALUES ('44444444-0008-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', 'KA-01-SX-1401', 42, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.routes (id, school_id, route_number, route_name, bus_id, driver_id, is_active)
VALUES ('44444444-0009-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', '14', 'Indiranagar - Domlur Morning Express', '44444444-0008-4000-8000-000000000001', '44444444-0000-4000-8000-000000000008', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.invoices (id, school_id, student_id, invoice_no, total_amount, due_date, status)
VALUES
  ('44444444-0010-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444', '44444444-0005-4000-8000-000000000001', 'SXMA-INV-2026-001', 24000, DATE '2026-12-31', 'unpaid'),
  ('44444444-0010-4000-8000-000000000002', '44444444-4444-4444-8444-444444444444', '44444444-0005-4000-8000-000000000002', 'SXMA-INV-2026-002', 24000, DATE '2026-10-15', 'paid')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.invoice_items (id, invoice_id, category, title, amount)
VALUES
  ('44444444-0011-4000-8000-000000000001', '44444444-0010-4000-8000-000000000001', 'tuition', 'Term 2 Composite Tuition Fee', 18000),
  ('44444444-0011-4000-8000-000000000002', '44444444-0010-4000-8000-000000000001', 'lab', 'Science & Computer Lab Access', 6000),
  ('44444444-0011-4000-8000-000000000003', '44444444-0010-4000-8000-000000000002', 'tuition', 'Term 2 Composite Tuition Fee', 24000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.notices (id, school_id, title, content, category, priority, target_roles, published_by)
VALUES (
  '44444444-0012-4000-8000-000000000001',
  '44444444-4444-4444-8444-444444444444',
  'Welcome to Academic Session 2026-27',
  'St. Xavier''s Model Academy portal is active for faculty, front desk, admissions, accounts, parents, and students.',
  'general',
  'normal',
  ARRAY['admin','teacher','parent','student','receptionist','accountant','admissions_officer'],
  '44444444-0000-4000-8000-000000000001'
)
ON CONFLICT (id) DO NOTHING;
