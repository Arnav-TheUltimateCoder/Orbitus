-- ============================================================================
-- 🚀 ORBITUS READY-TO-TEST MOCK PROFILES
-- ============================================================================
-- Use these credentials on the Login screen to switch roles instantly.
-- 
-- 1. Student (Loop)
--    Tenant ID: SCH001 | Roll/ID: STU-1042 | PIN: 1234
-- 
-- 2. Teacher (Pen)
--    Tenant ID: SCH001 | Roll/ID: TCH-5021 | PIN: 5678
-- 
-- 3. Parent
--    Tenant ID: SCH001 | Roll/ID: PAR-9901 | PIN: 9012
-- 
-- 4. Superuser (Admin)
--    Tenant ID: SCH001 | Roll/ID: ADM-0001 | PIN: 0000
-- ============================================================================
-- ORBITUS — DEMO TENANT SEED DATA
-- Run AFTER schema.sql in Supabase SQL Editor
-- ============================================================================

-- 1. DEMO SCHOOL
INSERT INTO schools (id, slug, name, board, address, city, state, pincode, phone, email, upi_vpa, accent_color, academic_year, config)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'greenvalley-pune',
  'Green Valley Public School',
  'CBSE',
  '14th Cross, Koramangala Outer Ring Road',
  'Bengaluru',
  'Karnataka',
  '560034',
  '+91 80 2553 4400',
  'office@greenvalley.edu.in',
  'greenvalley@sbi',
  '#059669',
  '2026-27',
  '{"demo": true, "modules": ["transport","finance","ai_studio","attendance","communications"]}'
) ON CONFLICT (slug) DO NOTHING;

-- 2. CLASSES & SECTIONS
INSERT INTO classes (id, school_id, name, grade_num) VALUES
  ('c0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'Grade 9', 9),
  ('c0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 'Grade 10', 10)
ON CONFLICT DO NOTHING;

INSERT INTO sections (id, school_id, class_id, name, room, capacity) VALUES
  ('s0000000-0000-0000-0000-00000000009a', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000009', 'A', 'Room 201', 35),
  ('s0000000-0000-0000-0000-00000000009b', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000009', 'B', 'Room 202', 35),
  ('s0000000-0000-0000-0000-000000000010a', 'a0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000010', 'A', 'Room 301', 35)
ON CONFLICT DO NOTHING;

-- 3. SUBJECTS
INSERT INTO subjects (id, school_id, name, code, subject_type) VALUES
  ('sub00000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Science', 'SCI', 'core'),
  ('sub00000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Mathematics', 'MATH', 'core'),
  ('sub00000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'English', 'ENG', 'core'),
  ('sub00000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Social Science', 'SST', 'core'),
  ('sub00000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Hindi', 'HIN', 'core'),
  ('sub00000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Computer Science', 'CS', 'elective')
ON CONFLICT DO NOTHING;

-- 4. USERS (Teachers, Admin, Driver, Parents)
-- Note: auth_id will be linked when real Supabase Auth is wired up
INSERT INTO users (id, school_id, full_name, email, phone, role, designation) VALUES
  -- Admin
  ('u0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Dr. Priya Venkatesh', 'principal@greenvalley.edu.in', '+919900100100', 'admin', 'Principal'),
  -- Teachers
  ('u0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 'Mrs. Nandini Rao', 'nandini.rao@greenvalley.edu.in', '+919845011001', 'teacher', 'Science HOD'),
  ('u0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000001', 'Mr. David Sen', 'david.sen@greenvalley.edu.in', '+919845011002', 'teacher', 'Mathematics'),
  ('u0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000001', 'Dr. Ananya Sen', 'ananya.sen@greenvalley.edu.in', '+919845011003', 'teacher', 'English'),
  ('u0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000001', 'Prof. Vikas Gupta', 'vikas.gupta@greenvalley.edu.in', '+919845011004', 'teacher', 'Social Science'),
  -- Driver
  ('u0000000-0000-0000-0000-000000000020', 'a0000000-0000-0000-0000-000000000001', 'Rajesh Kumar', 'rajesh.k@greenvalley.edu.in', '+919845012345', 'driver', 'Bus Driver'),
  -- Parents
  ('u0000000-0000-0000-0000-000000000030', 'a0000000-0000-0000-0000-000000000001', 'Vikram Sharma', 'vikram.sharma@gmail.com', '+919876543210', 'parent', NULL),
  ('u0000000-0000-0000-0000-000000000031', 'a0000000-0000-0000-0000-000000000001', 'Meena Iyer', 'meena.iyer@gmail.com', '+919845044556', 'parent', NULL),
  ('u0000000-0000-0000-0000-000000000032', 'a0000000-0000-0000-0000-000000000001', 'Ravi Varma', 'ravi.varma@gmail.com', '+919845077889', 'parent', NULL)
ON CONFLICT DO NOTHING;

-- 5. STUDENTS
INSERT INTO students (id, school_id, admission_no, full_name, date_of_birth, gender, section_id, roll_no) VALUES
  ('st000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'GR-2024-418', 'Aarav Sharma', '2012-08-14', 'male', 's0000000-0000-0000-0000-00000000009b', 18),
  ('st000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'GR-2024-102', 'Ananya Iyer', '2013-03-22', 'female', 's0000000-0000-0000-0000-00000000009a', 4),
  ('st000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'GR-2023-315', 'Rohan Varma', '2012-11-05', 'male', 's0000000-0000-0000-0000-00000000009b', 24),
  ('st000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'GR-2024-089', 'Meera Patel', '2014-06-17', 'female', 's0000000-0000-0000-0000-00000000009a', 12)
ON CONFLICT DO NOTHING;

-- 6. PARENT-STUDENT LINKS
INSERT INTO student_parents (student_id, parent_id, relation, is_primary) VALUES
  ('st000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000030', 'father', true),
  ('st000000-0000-0000-0000-000000000002', 'u0000000-0000-0000-0000-000000000031', 'mother', true),
  ('st000000-0000-0000-0000-000000000003', 'u0000000-0000-0000-0000-000000000032', 'father', true)
ON CONFLICT DO NOTHING;

-- 7. TEACHER-SUBJECT ASSIGNMENTS
INSERT INTO teacher_subjects (teacher_id, subject_id, section_id) VALUES
  ('u0000000-0000-0000-0000-000000000010', 'sub00000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b'),
  ('u0000000-0000-0000-0000-000000000011', 'sub00000-0000-0000-0000-000000000002', 's0000000-0000-0000-0000-00000000009b'),
  ('u0000000-0000-0000-0000-000000000012', 'sub00000-0000-0000-0000-000000000003', 's0000000-0000-0000-0000-00000000009b'),
  ('u0000000-0000-0000-0000-000000000013', 'sub00000-0000-0000-0000-000000000004', 's0000000-0000-0000-0000-00000000009b')
ON CONFLICT DO NOTHING;

-- 8. TRANSPORT: Bus, Route, Stops
INSERT INTO buses (id, school_id, bus_number, capacity) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'KA-01-MJ-8821', 42)
ON CONFLICT DO NOTHING;

INSERT INTO routes (id, school_id, route_number, route_name, bus_id, driver_id) VALUES
  ('r0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Route 14', 'Koramangala — Green Valley Central', 'b0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000020')
ON CONFLICT DO NOTHING;

INSERT INTO route_stops (id, route_id, stop_name, lat, lng, stop_order, scheduled_time, geofence_radius_m) VALUES
  ('rs000000-0000-0000-0000-000000000001', 'r0000000-0000-0000-0000-000000000001', 'Koramangala 4th Block', 12.9352, 77.6245, 1, '07:35', 300),
  ('rs000000-0000-0000-0000-000000000002', 'r0000000-0000-0000-0000-000000000001', 'Sony World Junction', 12.9421, 77.6298, 2, '07:45', 300),
  ('rs000000-0000-0000-0000-000000000003', 'r0000000-0000-0000-0000-000000000001', 'Indiranagar 100ft Road', 12.9565, 77.6400, 3, '07:55', 300),
  ('rs000000-0000-0000-0000-000000000004', 'r0000000-0000-0000-0000-000000000001', 'Defence Colony', 12.9565, 77.6438, 4, '08:05', 300),
  ('rs000000-0000-0000-0000-000000000005', 'r0000000-0000-0000-0000-000000000001', 'Green Valley Central Campus', 12.9690, 77.6495, 5, '08:20', 500)
ON CONFLICT DO NOTHING;

-- 9. STUDENT BUS ASSIGNMENTS
INSERT INTO student_bus_assignments (student_id, route_id, stop_id) VALUES
  ('st000000-0000-0000-0000-000000000001', 'r0000000-0000-0000-0000-000000000001', 'rs000000-0000-0000-0000-000000000004'),
  ('st000000-0000-0000-0000-000000000002', 'r0000000-0000-0000-0000-000000000001', 'rs000000-0000-0000-0000-000000000001'),
  ('st000000-0000-0000-0000-000000000003', 'r0000000-0000-0000-0000-000000000001', 'rs000000-0000-0000-0000-000000000002')
ON CONFLICT DO NOTHING;

-- 10. FEE STRUCTURE & INVOICE
INSERT INTO fee_structures (id, school_id, name, academic_year, term) VALUES
  ('fs000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Term 2 Fee 2026-27', '2026-27', 'Term 2')
ON CONFLICT DO NOTHING;

INSERT INTO fee_structure_items (fee_structure_id, category, title, amount) VALUES
  ('fs000000-0000-0000-0000-000000000001', 'Tuition', 'Term 2 Tuition Fee', 28500),
  ('fs000000-0000-0000-0000-000000000001', 'Transport', 'Bus Transport (Term 2)', 4200),
  ('fs000000-0000-0000-0000-000000000001', 'Lab & Tech', 'STEM Lab Access Fee', 2800)
ON CONFLICT DO NOTHING;

INSERT INTO invoices (id, school_id, student_id, invoice_no, total_amount, due_date, status) VALUES
  ('inv00000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'st000000-0000-0000-0000-000000000001', 'INV-2026-00142', 35500, '2026-09-30', 'unpaid')
ON CONFLICT DO NOTHING;

INSERT INTO invoice_items (invoice_id, category, title, amount) VALUES
  ('inv00000-0000-0000-0000-000000000001', 'Tuition', 'Term 2 Tuition Fee', 28500),
  ('inv00000-0000-0000-0000-000000000001', 'Transport', 'Bus Transport (Term 2)', 4200),
  ('inv00000-0000-0000-0000-000000000001', 'Lab & Tech', 'STEM Lab Access Fee', 2800)
ON CONFLICT DO NOTHING;

-- 11. TIMETABLE (Monday for Grade 9-B)
INSERT INTO timetable_slots (school_id, section_id, subject_id, teacher_id, day_of_week, period_num, start_time, end_time, room) VALUES
  ('a0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b', 'sub00000-0000-0000-0000-000000000002', 'u0000000-0000-0000-0000-000000000011', 0, 1, '08:30', '09:15', 'Room 202'),
  ('a0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b', 'sub00000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000010', 0, 2, '09:15', '10:00', 'Lab 3'),
  ('a0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b', 'sub00000-0000-0000-0000-000000000003', 'u0000000-0000-0000-0000-000000000012', 0, 3, '10:15', '11:00', 'Room 202'),
  ('a0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b', 'sub00000-0000-0000-0000-000000000004', 'u0000000-0000-0000-0000-000000000013', 0, 4, '11:00', '11:45', 'Room 202'),
  ('a0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-00000000009b', 'sub00000-0000-0000-0000-000000000006', NULL, 0, 5, '12:30', '13:15', 'CS Lab')
ON CONFLICT DO NOTHING;

-- 12. SAMPLE NOTICES
INSERT INTO notices (school_id, title, content, category, priority, target_roles, published_by) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Route 14 Live Tracking Enabled', 'Parents can now track Bus Route 14 in real-time via the Orbitus Parent dashboard.', 'transport', 'normal', '{"parent"}', 'u0000000-0000-0000-0000-000000000001'),
  ('a0000000-0000-0000-0000-000000000001', 'Inter-School Science Olympiad', 'Selections for the regional Science Olympiad begin next week. Interested students from Grade 9 and 10 may register with Mrs. Rao.', 'academic', 'normal', '{"parent","student","teacher"}', 'u0000000-0000-0000-0000-000000000001'),
  ('a0000000-0000-0000-0000-000000000001', 'Term 2 Fee Window Open', 'Zero-fee UPI payment for Term 2 dues is now active. Pay directly via the Parent dashboard with 0% processing charges.', 'general', 'high', '{"parent"}', 'u0000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- SEED COMPLETE
-- Demo School: Green Valley Public School (Bengaluru)
-- 1 School, 6 Subjects, 3 Sections, 9 Users, 4 Students, 1 Bus, 1 Route,
-- 5 Stops, 1 Invoice, 5 Timetable Periods, 3 Notices
-- ============================================================================
