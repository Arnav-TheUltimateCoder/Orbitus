-- Demo tenant: Green Valley Public School
-- Run AFTER database/schema.sql
-- Creates auth users + matching Orbitus rows aligned with mockData.ts

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DELETE FROM auth.identities WHERE user_id IN (
  '22222222-2222-4222-8222-222222222221',
  '22222222-2222-4222-8222-222222222222',
  '22222222-2222-4222-8222-222222222223',
  '22222222-2222-4222-8222-222222222224',
  '22222222-2222-4222-8222-222222222225',
  '33333333-3333-4333-8333-333333333325'
);
DELETE FROM auth.users WHERE id IN (
  '22222222-2222-4222-8222-222222222221',
  '22222222-2222-4222-8222-222222222222',
  '22222222-2222-4222-8222-222222222223',
  '22222222-2222-4222-8222-222222222224',
  '22222222-2222-4222-8222-222222222225',
  '33333333-3333-4333-8333-333333333325'
);

INSERT INTO public.schools (id, name, slug, city)
VALUES 
  ('11111111-1111-4111-8111-111111111111', 'Green Valley Public School', 'green-valley', 'Pune'),
  ('33333333-3333-4333-8333-333333333333', 'MAD School', 'mad-school', 'Pune')
ON CONFLICT (id) DO NOTHING;


INSERT INTO public.roles (id, slug, name) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000001', 'parent', 'Parent'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'teacher', 'Teacher'),
  ('aaaaaaaa-0000-4000-8000-000000000003', 'driver', 'Driver'),
  ('aaaaaaaa-0000-4000-8000-000000000004', 'student', 'Student'),
  ('aaaaaaaa-0000-4000-8000-000000000005', 'admin', 'Admin'),
  ('aaaaaaaa-0000-4000-8000-000000000006', 'staff', 'Staff')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.permissions (id, code, description) VALUES
  ('bbbbbbbb-0000-4000-8000-000000000001', 'students.read', 'Read students'),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'attendance.write', 'Mark attendance'),
  ('bbbbbbbb-0000-4000-8000-000000000003', 'transport.write', 'Write telemetry'),
  ('bbbbbbbb-0000-4000-8000-000000000004', 'payments.read', 'Read invoices'),
  ('bbbbbbbb-0000-4000-8000-000000000005', 'quizzes.write', 'Create quizzes'),
  ('bbbbbbbb-0000-4000-8000-000000000006', 'notices.read', 'Read notices'),
  ('bbbbbbbb-0000-4000-8000-000000000007', 'incidents.write', 'Create incidents')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.slug = 'admin')
   OR (r.slug = 'teacher' AND p.code IN ('students.read', 'attendance.write', 'quizzes.write', 'notices.read'))
   OR (r.slug = 'parent' AND p.code IN ('students.read', 'payments.read', 'notices.read'))
   OR (r.slug = 'driver' AND p.code IN ('transport.write', 'incidents.write'))
   OR (r.slug = 'student' AND p.code IN ('notices.read', 'quizzes.write'))
ON CONFLICT DO NOTHING;

INSERT INTO public.classes (id, school_id, name, grade) VALUES
  ('cccccccc-0000-4000-8000-000000000009', '11111111-1111-4111-8111-111111111111', 'Grade 9', '9')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sections (id, school_id, class_id, name) VALUES
  ('cccccccc-0000-4000-8000-00000000000b', '11111111-1111-4111-8111-111111111111', 'cccccccc-0000-4000-8000-000000000009', 'B')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.subjects (id, school_id, name, code) VALUES
  ('dddddddd-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Science', 'SCI'),
  ('dddddddd-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'Mathematics', 'MAT')
ON CONFLICT (id) DO NOTHING;

-- Auth users (email + PIN-style passwords matching AuthScreen defaults)
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) VALUES
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-4222-8222-222222222221',
  'authenticated', 'authenticated',
  '9876543210@parent.orbitus',
  crypt('4209', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'parent', 'school_id', '11111111-1111-4111-8111-111111111111'),
  jsonb_build_object('role', 'parent', 'school_id', '11111111-1111-4111-8111-111111111111', 'full_name', 'Priya Sharma'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-4222-8222-222222222222',
  'authenticated', 'authenticated',
  'teacher@greenvalley.orbitus',
  crypt('1408', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'teacher', 'school_id', '11111111-1111-4111-8111-111111111111'),
  jsonb_build_object('role', 'teacher', 'school_id', '11111111-1111-4111-8111-111111111111', 'full_name', 'Anjali Rao'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-4222-8222-222222222223',
  'authenticated', 'authenticated',
  'driver@greenvalley.orbitus',
  crypt('1408', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'driver', 'school_id', '11111111-1111-4111-8111-111111111111'),
  jsonb_build_object('role', 'driver', 'school_id', '11111111-1111-4111-8111-111111111111', 'full_name', 'Rajesh Kumar'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-4222-8222-222222222224',
  'authenticated', 'authenticated',
  'gr-2024-418@student.orbitus',
  crypt('1408', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'student', 'school_id', '11111111-1111-4111-8111-111111111111'),
  jsonb_build_object('role', 'student', 'school_id', '11111111-1111-4111-8111-111111111111', 'full_name', 'Aarav Sharma'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '22222222-2222-4222-8222-222222222225',
  'authenticated', 'authenticated',
  'admin@greenvalley.orbitus',
  crypt('4209', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'admin', 'school_id', '11111111-1111-4111-8111-111111111111'),
  jsonb_build_object('role', 'admin', 'school_id', '11111111-1111-4111-8111-111111111111', 'full_name', 'Campus Admin'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
),
(
  '00000000-0000-0000-0000-000000000000',
  '33333333-3333-4333-8333-333333333325',
  'authenticated', 'authenticated',
  'admin@madschool.orbitus',
  crypt('OrbitusTest!2026', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'admin', 'school_id', '33333333-3333-4333-8333-333333333333'),
  jsonb_build_object('role', 'admin', 'school_id', '33333333-3333-4333-8333-333333333333', 'full_name', 'MAD School Admin'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
);

INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
SELECT id, id, id::text,
  jsonb_build_object('sub', id::text, 'email', email),
  'email', timezone('utc', now()), timezone('utc', now()), timezone('utc', now())
FROM auth.users
WHERE id IN (
  '22222222-2222-4222-8222-222222222221',
  '22222222-2222-4222-8222-222222222222',
  '22222222-2222-4222-8222-222222222223',
  '22222222-2222-4222-8222-222222222224',
  '22222222-2222-4222-8222-222222222225',
  '33333333-3333-4333-8333-333333333325'
);

INSERT INTO public.users (id, school_id, role_id, email, phone, full_name) VALUES
  ('22222222-2222-4222-8222-222222222221', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000001', '9876543210@parent.orbitus', '9876543210', 'Priya Sharma'),
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000002', 'teacher@greenvalley.orbitus', NULL, 'Anjali Rao'),
  ('22222222-2222-4222-8222-222222222223', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000003', 'driver@greenvalley.orbitus', NULL, 'Rajesh Kumar'),
  ('22222222-2222-4222-8222-222222222224', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000004', 'gr-2024-418@student.orbitus', NULL, 'Aarav Sharma'),
  ('22222222-2222-4222-8222-222222222225', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-000000000005', 'admin@greenvalley.orbitus', NULL, 'Campus Admin'),
  ('33333333-3333-4333-8333-333333333325', '33333333-3333-4333-8333-333333333333', 'aaaaaaaa-0000-4000-8000-000000000005', 'admin@madschool.orbitus', NULL, 'MAD School Admin');


INSERT INTO public.teachers (id, school_id, user_id, full_name, employee_code) VALUES
  ('eeeeeeee-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'Anjali Rao', 'TCH-014');

INSERT INTO public.parents (id, school_id, user_id, full_name, phone) VALUES
  ('ffffffff-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222221', 'Priya Sharma', '9876543210');

INSERT INTO public.students (id, school_id, user_id, section_id, admission_no, full_name, grade, digital_id) VALUES
  ('99999999-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', NULL, 'cccccccc-0000-4000-8000-00000000000b', 'STU-7A-001', 'Ananya Iyer', 'Grade 7-A', 'ORB-7A-001'),
  ('99999999-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', NULL, NULL, 'STU-8C-002', 'Rohan Varma', 'Grade 8-C', 'ORB-8C-002'),
  ('99999999-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', NULL, NULL, 'STU-6B-003', 'Meera Patel', 'Grade 6-B', 'ORB-6B-003'),
  ('99999999-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222224', 'cccccccc-0000-4000-8000-00000000000b', 'GR-2024-418', 'Aarav Sharma', 'Grade 9-B', 'ORB-9B-042');

INSERT INTO public.student_parents (student_id, parent_id, relationship) VALUES
  ('99999999-0000-4000-8000-000000000004', 'ffffffff-0000-4000-8000-000000000001', 'mother');

INSERT INTO public.drivers (id, school_id, user_id, full_name, phone, license_no) VALUES
  ('77777777-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222223', 'Rajesh Kumar', '9845099001', 'KA-07-2021-44821');

INSERT INTO public.routes (id, school_id, name, code) VALUES
  ('66666666-0000-4000-8000-000000000014', '11111111-1111-4111-8111-111111111111', 'Route 14', 'R14');

INSERT INTO public.route_stops (id, school_id, route_id, name, lat, lng, scheduled_time, stop_order) VALUES
  ('55555555-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', 'Koramangala 4th Block', 12.9340, 77.6278, '07:35', 1),
  ('55555555-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', 'Sony World Junction', 12.9380, 77.6345, '07:44', 2),
  ('55555555-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', 'Indiranagar 100ft Road', 12.9460, 77.6395, '07:53', 3),
  ('55555555-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', 'Defence Colony', 12.9565, 77.6438, '08:05', 4),
  ('55555555-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', 'Green Valley Central Campus', 12.9690, 77.6495, '08:20', 5);

INSERT INTO public.buses (id, school_id, route_id, driver_id, bus_code) VALUES
  ('44444444-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '66666666-0000-4000-8000-000000000014', '77777777-0000-4000-8000-000000000001', 'BUS_01');

INSERT INTO public.bus_telemetry (school_id, bus_id, bus_code, lat, lng, speed, heading)
VALUES ('11111111-1111-4111-8111-111111111111', '44444444-0000-4000-8000-000000000001', 'BUS_01', 12.9290, 77.6210, 34, 48);

INSERT INTO public.fee_structures (id, school_id, name, academic_year) VALUES
  ('33333333-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'AY 2025-26 Term 1', '2025-26');

INSERT INTO public.invoices (id, school_id, student_id, fee_structure_id, total_amount, status, due_date) VALUES
  ('33333333-0000-4000-8000-000000000010', '11111111-1111-4111-8111-111111111111', '99999999-0000-4000-8000-000000000004', '33333333-0000-4000-8000-000000000001', 35500, 'unpaid', '2025-10-15');

INSERT INTO public.invoice_items (school_id, invoice_id, title, category, amount) VALUES
  ('11111111-1111-4111-8111-111111111111', '33333333-0000-4000-8000-000000000010', 'Term 1 Tuition', 'Tuition', 22000),
  ('11111111-1111-4111-8111-111111111111', '33333333-0000-4000-8000-000000000010', 'Transport Q2', 'Transport', 8500),
  ('11111111-1111-4111-8111-111111111111', '33333333-0000-4000-8000-000000000010', 'Lab & Tech', 'Lab & Tech', 5000);

INSERT INTO public.notices (school_id, author_id, title, category, priority, content) VALUES
  ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222225', 'PTM — Grade 9', 'Academic', 'normal', 'Parent-teacher meeting scheduled this Saturday.'),
  ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222225', 'Route 14 delay window', 'Transit', 'high', 'Monsoon traffic may add 8–12 minutes on Route 14.');

INSERT INTO public.timetables (school_id, section_id, subject_id, teacher_id, period, weekday, starts_at, ends_at, room) VALUES
  ('11111111-1111-4111-8111-111111111111', 'cccccccc-0000-4000-8000-00000000000b', 'dddddddd-0000-4000-8000-000000000001', 'eeeeeeee-0000-4000-8000-000000000001', 1, 1, '08:30', '09:15', 'Lab 2'),
  ('11111111-1111-4111-8111-111111111111', 'cccccccc-0000-4000-8000-00000000000b', 'dddddddd-0000-4000-8000-000000000002', 'eeeeeeee-0000-4000-8000-000000000001', 2, 1, '09:20', '10:05', '9-B');
