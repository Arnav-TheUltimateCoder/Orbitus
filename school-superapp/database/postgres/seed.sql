INSERT INTO schools (id, name, city)
VALUES ('00000000-0000-0000-0000-000000000001', 'Greenfield Public School', 'Delhi');

INSERT INTO users (id, school_id, full_name, email, password_hash, role)
VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Aarav Mehta', 'student@school.test', 'demo', 'student'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Mrs. Mehta', 'parent@school.test', 'demo', 'parent'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Nisha Rao', 'teacher@school.test', 'demo', 'teacher'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'School Admin', 'admin@school.test', 'demo', 'admin');
