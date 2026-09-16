-- ============================================================================
-- ORBITUS — PRODUCTION DATABASE SCHEMA
-- School Operating System | PostgreSQL (Supabase)
-- ============================================================================
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql/new
-- This replaces the old prototype supabase_schema.sql
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 0. UTILITY: Auto-update timestamp trigger
-- ============================================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 1. MULTI-TENANCY: Schools
-- ============================================================================
CREATE TABLE IF NOT EXISTS schools (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug        TEXT NOT NULL UNIQUE,          -- e.g. "greenvalley-pune"
  name        TEXT NOT NULL,                 -- "Green Valley Public School"
  board       TEXT DEFAULT 'CBSE',           -- CBSE, ICSE, State
  address     TEXT,
  city        TEXT,
  state       TEXT,
  pincode     TEXT,
  phone       TEXT,
  email       TEXT,
  website     TEXT,
  logo_url    TEXT,
  accent_color TEXT DEFAULT '#059669',       -- brand color for white-labeling
  upi_vpa     TEXT,                          -- "school@sbi" for zero-fee checkout
  currency    TEXT DEFAULT 'INR',
  academic_year TEXT DEFAULT '2026-27',
  is_active   BOOLEAN DEFAULT true,
  config      JSONB DEFAULT '{}',            -- feature flags, modules enabled
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER schools_updated_at BEFORE UPDATE ON schools
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 2. IDENTITY: Users, Roles, Permissions
-- ============================================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  auth_id     UUID UNIQUE,                   -- links to Supabase Auth (auth.users.id)
  email       TEXT,
  phone       TEXT,
  full_name   TEXT NOT NULL,
  avatar_url  TEXT,
  role        TEXT NOT NULL CHECK (role IN ('admin','teacher','parent','student','staff','driver')),
  designation TEXT,                           -- e.g. "Vice Principal", "Science HOD"
  staff_type  TEXT,                           -- e.g. "security","accountant","librarian","reception","maintenance"
  is_active   BOOLEAN DEFAULT true,
  last_login  TIMESTAMPTZ,
  metadata    JSONB DEFAULT '{}',            -- flexible per-role config
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_users_school ON users(school_id);
CREATE INDEX idx_users_auth ON users(auth_id);
CREATE INDEX idx_users_role ON users(school_id, role);
CREATE INDEX idx_users_email ON users(email);

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS permissions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource    TEXT NOT NULL,                  -- e.g. "attendance", "transport", "finance"
  actions     TEXT[] NOT NULL DEFAULT '{}',   -- e.g. {"read","write","delete"}
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, resource)
);

CREATE INDEX idx_permissions_user ON permissions(user_id);

-- ============================================================================
-- 3. ACADEMIC STRUCTURE: Classes, Sections, Subjects
-- ============================================================================
CREATE TABLE IF NOT EXISTS classes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,                  -- "Grade 9"
  grade_num   INT,                            -- 9
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_classes_school ON classes(school_id);

CREATE TABLE IF NOT EXISTS sections (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  class_id    UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,                  -- "A", "B", "C"
  class_teacher_id UUID REFERENCES users(id),
  room        TEXT,                           -- "Room 204"
  capacity    INT DEFAULT 40,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_sections_class ON sections(class_id);

CREATE TABLE IF NOT EXISTS subjects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,                  -- "Science", "Mathematics"
  code        TEXT,                           -- "SCI", "MATH"
  subject_type TEXT DEFAULT 'core' CHECK (subject_type IN ('core','elective','co_curricular')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_subjects_school ON subjects(school_id);

-- ============================================================================
-- 4. PEOPLE: Students, Parents, Teachers, Staff
-- ============================================================================
CREATE TABLE IF NOT EXISTS students (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id    UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id      UUID REFERENCES users(id) ON DELETE SET NULL,
  admission_no TEXT NOT NULL,                 -- "GR-2024-418"
  full_name    TEXT NOT NULL,
  date_of_birth DATE,
  gender       TEXT CHECK (gender IN ('male','female','other')),
  section_id   UUID REFERENCES sections(id),
  roll_no      INT,
  blood_group  TEXT,
  medical_notes TEXT,
  photo_url    TEXT,
  is_active    BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id, admission_no)
);

CREATE INDEX idx_students_school ON students(school_id);
CREATE INDEX idx_students_section ON students(section_id);

CREATE TRIGGER students_updated_at BEFORE UPDATE ON students
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS student_parents (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  parent_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  relation    TEXT DEFAULT 'guardian' CHECK (relation IN ('father','mother','guardian')),
  is_primary  BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, parent_id)
);

CREATE INDEX idx_sp_student ON student_parents(student_id);
CREATE INDEX idx_sp_parent ON student_parents(parent_id);

CREATE TABLE IF NOT EXISTS teacher_subjects (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  section_id  UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(teacher_id, subject_id, section_id)
);

-- ============================================================================
-- 5. TIMETABLE & ATTENDANCE
-- ============================================================================
CREATE TABLE IF NOT EXISTS timetable_slots (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  section_id  UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  subject_id  UUID REFERENCES subjects(id),
  teacher_id  UUID REFERENCES users(id),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Mon
  period_num  INT NOT NULL,
  start_time  TIME NOT NULL,
  end_time    TIME NOT NULL,
  room        TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_timetable_section ON timetable_slots(section_id, day_of_week);
CREATE INDEX idx_timetable_teacher ON timetable_slots(teacher_id, day_of_week);

CREATE TABLE IF NOT EXISTS attendance (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  section_id  UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('present','absent','late','excused')),
  marked_by   UUID REFERENCES users(id),
  marked_at   TIMESTAMPTZ DEFAULT now(),
  biometric   BOOLEAN DEFAULT false,
  notes       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id, session_date)
);

CREATE INDEX idx_attendance_student ON attendance(student_id, session_date);
CREATE INDEX idx_attendance_section_date ON attendance(section_id, session_date);

CREATE TABLE IF NOT EXISTS staff_attendance (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_date DATE NOT NULL,
  punch_in    TIMESTAMPTZ,
  punch_out   TIMESTAMPTZ,
  status      TEXT DEFAULT 'present' CHECK (status IN ('present','absent','leave','half_day')),
  geo_lat     DOUBLE PRECISION,
  geo_lng     DOUBLE PRECISION,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, session_date)
);

CREATE INDEX idx_staff_att_user ON staff_attendance(user_id, session_date);

CREATE TABLE IF NOT EXISTS leave_requests (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  leave_type  TEXT NOT NULL CHECK (leave_type IN ('casual','medical','earned','other')),
  start_date  DATE NOT NULL,
  end_date    DATE NOT NULL,
  reason      TEXT,
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','cancelled')),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER leave_updated_at BEFORE UPDATE ON leave_requests
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 6. TRANSPORT: Fleet, Routes, Telemetry, Boarding
-- ============================================================================
CREATE TABLE IF NOT EXISTS buses (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  bus_number  TEXT NOT NULL,                  -- "KA-01-MJ-8821"
  capacity    INT DEFAULT 40,
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_buses_school ON buses(school_id);

CREATE TABLE IF NOT EXISTS routes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  route_number TEXT NOT NULL,                 -- "Route 14"
  route_name  TEXT,                           -- "Koramangala - Green Valley"
  bus_id      UUID REFERENCES buses(id),
  driver_id   UUID REFERENCES users(id),
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_routes_school ON routes(school_id);

CREATE TABLE IF NOT EXISTS route_stops (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id    UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_name   TEXT NOT NULL,
  lat         DOUBLE PRECISION NOT NULL,
  lng         DOUBLE PRECISION NOT NULL,
  stop_order  INT NOT NULL,
  scheduled_time TIME,
  geofence_radius_m INT DEFAULT 500,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_stops_route ON route_stops(route_id, stop_order);

CREATE TABLE IF NOT EXISTS student_bus_assignments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  route_id    UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_id     UUID NOT NULL REFERENCES route_stops(id),
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(student_id)
);

CREATE TABLE IF NOT EXISTS bus_telemetry (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  route_id    UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  lat         DOUBLE PRECISION NOT NULL,
  lng         DOUBLE PRECISION NOT NULL,
  speed       INT DEFAULT 0,
  heading     INT DEFAULT 0,
  accuracy    DOUBLE PRECISION,
  is_offline  BOOLEAN DEFAULT false,
  delay_minutes INT DEFAULT 0,
  is_simulated BOOLEAN DEFAULT false,        -- DEMO MODE flag
  recorded_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Supabase Realtime for live tracking
ALTER PUBLICATION supabase_realtime ADD TABLE bus_telemetry;

CREATE INDEX idx_telemetry_route ON bus_telemetry(route_id, recorded_at DESC);

CREATE TABLE IF NOT EXISTS boarding_events (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  route_id    UUID NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  stop_id     UUID REFERENCES route_stops(id),
  event_type  TEXT NOT NULL CHECK (event_type IN ('boarded','dropped')),
  recorded_by UUID REFERENCES users(id),     -- driver
  lat         DOUBLE PRECISION,
  lng         DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_boarding_student ON boarding_events(student_id, recorded_at DESC);

-- ============================================================================
-- 7. FINANCE: Fee Structures, Invoices, Payments, Receipts
-- ============================================================================
CREATE TABLE IF NOT EXISTS fee_structures (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,                  -- "Term 2 Fee 2026-27"
  academic_year TEXT,
  term        TEXT,                           -- "Term 1", "Term 2"
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS fee_structure_items (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  fee_structure_id UUID NOT NULL REFERENCES fee_structures(id) ON DELETE CASCADE,
  category      TEXT NOT NULL,                -- "Tuition", "Transport", "Lab"
  title         TEXT NOT NULL,
  amount        INT NOT NULL,                 -- in smallest currency unit (paise) or whole rupees
  applicable_classes UUID[],                  -- optional class filtering
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoices (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  invoice_no  TEXT NOT NULL,                  -- "INV-2026-00142"
  total_amount INT NOT NULL,
  due_date    DATE,
  status      TEXT DEFAULT 'unpaid' CHECK (status IN ('unpaid','partial','paid','overdue','cancelled')),
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id, invoice_no)
);

CREATE INDEX idx_invoices_student ON invoices(student_id);
CREATE INDEX idx_invoices_status ON invoices(school_id, status);

CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON invoices
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS invoice_items (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  amount      INT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  invoice_id  UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount      INT NOT NULL,
  method      TEXT DEFAULT 'upi' CHECK (method IN ('upi','neft','cash','cheque','card','other')),
  provider_ref TEXT,                          -- gateway transaction ID
  utr         TEXT,                           -- NPCI UTR for UPI
  status      TEXT DEFAULT 'intent' CHECK (status IN ('intent','pending','verified','failed','refunded','demo')),
  is_demo     BOOLEAN DEFAULT false,          -- DEMO PAYMENT flag
  verified_at TIMESTAMPTZ,
  verification_meta JSONB DEFAULT '{}',       -- webhook payload, bank response
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_payments_status ON payments(school_id, status);

CREATE TRIGGER payments_updated_at BEFORE UPDATE ON payments
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS receipts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  payment_id  UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  receipt_no  TEXT NOT NULL,
  pdf_url     TEXT,
  issued_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id, receipt_no)
);

-- ============================================================================
-- 8. ACADEMICS: Quizzes, Assignments, Competencies
-- ============================================================================
CREATE TABLE IF NOT EXISTS quizzes (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  subject_id  UUID REFERENCES subjects(id),
  topic       TEXT,
  target_section_id UUID REFERENCES sections(id),
  created_by  UUID REFERENCES users(id),
  source_type TEXT DEFAULT 'ai' CHECK (source_type IN ('ai','manual','import')),
  is_published BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_quizzes_school ON quizzes(school_id);
CREATE INDEX idx_quizzes_section ON quizzes(target_section_id);

CREATE TRIGGER quizzes_updated_at BEFORE UPDATE ON quizzes
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS quiz_questions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id         UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  question_text   TEXT NOT NULL,
  options         JSONB NOT NULL,             -- ["opt A","opt B","opt C","opt D"]
  correct_index   INT NOT NULL,
  explanation     TEXT,
  blooms_taxonomy TEXT CHECK (blooms_taxonomy IN ('Recall','Comprehension','Application','Analysis','Evaluation','Synthesis')),
  difficulty      TEXT DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  sort_order      INT DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_qq_quiz ON quiz_questions(quiz_id);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id     UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  answers     JSONB NOT NULL,                 -- {0: 2, 1: 0, 2: 3} (question_index: selected_option)
  score       INT,
  total       INT,
  completed_at TIMESTAMPTZ DEFAULT now(),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_attempts_student ON quiz_attempts(student_id);
CREATE INDEX idx_attempts_quiz ON quiz_attempts(quiz_id);

CREATE TABLE IF NOT EXISTS assignments (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  section_id  UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  subject_id  UUID REFERENCES subjects(id),
  title       TEXT NOT NULL,
  description TEXT,
  due_date    DATE,
  created_by  UUID REFERENCES users(id),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id    UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  content       TEXT,
  file_url      TEXT,
  grade         TEXT,
  feedback      TEXT,
  submitted_at  TIMESTAMPTZ DEFAULT now(),
  graded_by     UUID REFERENCES users(id),
  graded_at     TIMESTAMPTZ,
  UNIQUE(assignment_id, student_id)
);

CREATE TABLE IF NOT EXISTS competencies (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  student_id  UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_id  UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  learning_outcome_code TEXT,                 -- NEP 2020 / CBSE LO code
  description TEXT,
  level       TEXT DEFAULT 'developing' CHECK (level IN ('beginning','developing','proficient','advanced')),
  assessed_at TIMESTAMPTZ DEFAULT now(),
  assessed_by UUID REFERENCES users(id),
  source_quiz_id UUID REFERENCES quizzes(id),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- 9. COMMUNICATION: Notices, Messages, Notifications
-- ============================================================================
CREATE TABLE IF NOT EXISTS notices (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  category    TEXT DEFAULT 'general' CHECK (category IN ('general','urgent','academic','transport','event','administrative')),
  priority    TEXT DEFAULT 'normal' CHECK (priority IN ('low','normal','high','critical')),
  target_roles TEXT[],                        -- {"parent","teacher"} or NULL for all
  target_sections UUID[],                     -- specific sections or NULL for all
  published_by UUID REFERENCES users(id),
  published_at TIMESTAMPTZ DEFAULT now(),
  expires_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notices_school ON notices(school_id, published_at DESC);

CREATE TABLE IF NOT EXISTS messages (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  thread_id   UUID,                           -- groups messages into conversations
  channel     TEXT NOT NULL CHECK (channel IN ('parent_inquiry','student_doubt','staff_circular','direct')),
  sender_id   UUID NOT NULL REFERENCES users(id),
  recipient_id UUID REFERENCES users(id),     -- NULL for broadcasts
  subject     TEXT,
  body        TEXT NOT NULL,
  attachment_url TEXT,
  is_read     BOOLEAN DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_messages_thread ON messages(thread_id, created_at);
CREATE INDEX idx_messages_recipient ON messages(recipient_id, is_read);

CREATE TABLE IF NOT EXISTS notifications (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type  TEXT NOT NULL,                  -- STUDENT_ABSENT, BUS_DELAYED, PAYMENT_VERIFIED, etc.
  title       TEXT NOT NULL,
  body        TEXT,
  urgency     TEXT DEFAULT 'normal' CHECK (urgency IN ('low','normal','high','critical')),
  channel     TEXT DEFAULT 'in_app' CHECK (channel IN ('in_app','email','push','whatsapp')),
  is_read     BOOLEAN DEFAULT false,
  read_at     TIMESTAMPTZ,
  reference_type TEXT,                        -- "attendance", "payment", "incident"
  reference_id UUID,                          -- links to the source record
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_notif_user ON notifications(user_id, is_read, created_at DESC);

-- ============================================================================
-- 10. SAFETY: Incidents
-- ============================================================================
CREATE TABLE IF NOT EXISTS incidents (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  incident_no TEXT NOT NULL,                  -- "INC-2026-0047"
  severity    TEXT NOT NULL CHECK (severity IN ('low','medium','high','critical')),
  category    TEXT NOT NULL CHECK (category IN ('transport','medical','safety','infrastructure','welfare','other')),
  title       TEXT NOT NULL,
  description TEXT,
  location    TEXT,
  reported_by UUID NOT NULL REFERENCES users(id),
  assigned_to UUID REFERENCES users(id),
  affected_students UUID[],                   -- student IDs involved
  status      TEXT DEFAULT 'open' CHECK (status IN ('open','acknowledged','in_progress','resolved','closed')),
  resolution  TEXT,
  attachments TEXT[],                          -- file URLs
  resolved_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id, incident_no)
);

CREATE INDEX idx_incidents_school ON incidents(school_id, status);

CREATE TRIGGER incidents_updated_at BEFORE UPDATE ON incidents
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- 11. WORKFLOWS: Tasks & Approvals
-- ============================================================================
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  description TEXT,
  category    TEXT,                           -- "maintenance", "academic", "admin"
  priority    TEXT DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  status      TEXT DEFAULT 'open' CHECK (status IN ('open','assigned','in_progress','completed','cancelled')),
  assigned_to UUID REFERENCES users(id),
  created_by  UUID REFERENCES users(id),
  due_date    DATE,
  completed_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TABLE IF NOT EXISTS approvals (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  reference_type TEXT NOT NULL,               -- "leave_request", "document_request"
  reference_id UUID NOT NULL,
  requested_by UUID NOT NULL REFERENCES users(id),
  approver_id UUID REFERENCES users(id),
  status      TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  comments    TEXT,
  decided_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_approvals_approver ON approvals(approver_id, status);

-- ============================================================================
-- 12. DOCUMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS documents (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  category    TEXT NOT NULL CHECK (category IN ('curriculum','worksheet','circular','report_card','certificate','id_card','receipt','other')),
  title       TEXT NOT NULL,
  filename    TEXT NOT NULL,
  mime_type   TEXT,
  storage_path TEXT NOT NULL,                 -- Supabase Storage key
  file_size   INT,                            -- bytes
  uploaded_by UUID REFERENCES users(id),
  visibility  TEXT DEFAULT 'school' CHECK (visibility IN ('private','class','school','public')),
  target_sections UUID[],
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_docs_school ON documents(school_id, category);

-- ============================================================================
-- 13. AUDIT LOG
-- ============================================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id   UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id),
  action      TEXT NOT NULL,                  -- "attendance.marked", "payment.verified", "sos.triggered"
  resource    TEXT,                           -- table/entity name
  resource_id UUID,                          -- record ID
  details     JSONB DEFAULT '{}',            -- change payload
  ip_address  TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_audit_school ON audit_logs(school_id, created_at DESC);
CREATE INDEX idx_audit_user ON audit_logs(user_id, created_at DESC);

-- ============================================================================
-- 14. ROW-LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_parents ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE route_stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_bus_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE bus_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE boarding_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE fee_structure_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE competencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Service role bypass (for backend operations)
-- These policies allow the service_role key full access while restricting anon/authenticated
-- Detailed per-role policies will be added as features are wired up

-- Basic tenant isolation: authenticated users can only read their own school's data
CREATE POLICY "tenant_isolation_schools" ON schools
  FOR SELECT USING (true);  -- schools list is public for login/selection

CREATE POLICY "tenant_isolation_users" ON users
  FOR SELECT USING (
    school_id IN (
      SELECT school_id FROM users WHERE auth_id = auth.uid()
    )
  );

-- Bus telemetry: readable by anyone in the same school (parents need live tracking)
CREATE POLICY "telemetry_read" ON bus_telemetry
  FOR SELECT USING (
    route_id IN (
      SELECT r.id FROM routes r
      JOIN users u ON u.school_id = r.school_id
      WHERE u.auth_id = auth.uid()
    )
  );

-- Notifications: users can only read their own
CREATE POLICY "notif_own_read" ON notifications
  FOR SELECT USING (
    user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

CREATE POLICY "notif_own_update" ON notifications
  FOR UPDATE USING (
    user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
  );

-- ============================================================================
-- 15. STORAGE BUCKETS
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('curriculum_uploads', 'curriculum_uploads', false),
  ('documents', 'documents', false),
  ('avatars', 'avatars', true),
  ('receipts', 'receipts', false)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- SCHEMA COMPLETE: 38 tables, 40+ indexes, RLS enabled, triggers configured
-- ============================================================================

-- ============================================================================
-- 39. CMS: School Website Settings
-- ============================================================================
CREATE TABLE IF NOT EXISTS school_website_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  hero_title TEXT,
  hero_subtitle TEXT,
  about_text TEXT,
  primary_color TEXT,
  secondary_color TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  address TEXT,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(school_id)
);

CREATE TRIGGER school_website_settings_updated_at BEFORE UPDATE ON school_website_settings
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

