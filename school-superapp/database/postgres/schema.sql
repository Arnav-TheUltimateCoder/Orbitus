CREATE TYPE user_role AS ENUM ('management', 'admin', 'teacher', 'student', 'parent');

CREATE TABLE schools (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL
);

CREATE TABLE users (
  id UUID PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES schools(id),
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE student_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  medical_notes TEXT
);

CREATE TABLE parent_ward_links (
  parent_id UUID NOT NULL REFERENCES users(id),
  student_id UUID NOT NULL REFERENCES users(id),
  relation TEXT NOT NULL,
  PRIMARY KEY (parent_id, student_id)
);

CREATE TABLE teacher_assignments (
  teacher_id UUID NOT NULL REFERENCES users(id),
  class_name TEXT NOT NULL,
  section TEXT NOT NULL,
  subject TEXT NOT NULL,
  PRIMARY KEY (teacher_id, class_name, section, subject)
);

CREATE TABLE attendance_records (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES users(id),
  teacher_id UUID NOT NULL REFERENCES users(id),
  class_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'leave')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE fee_ledgers (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES users(id),
  label TEXT NOT NULL,
  amount_paise INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('due', 'paid', 'waived')),
  due_date DATE NOT NULL
);

CREATE TABLE gate_passes (
  id UUID PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES users(id),
  requested_by UUID NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('requested', 'approved', 'rejected')),
  visit_time TIMESTAMPTZ NOT NULL
);
