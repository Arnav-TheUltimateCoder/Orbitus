-- ORBITUS - Reception and Accounting role expansion

INSERT INTO roles (name, display_name, description, is_system) VALUES
  ('receptionist', 'Receptionist / Admissions Officer',
   'Front-desk registration, admissions, visitors, appointments, and document handoffs.', true),
  ('accountant', 'Accountant / Finance Officer',
   'Fee collection, reconciliation, expenses, receipts, and finance reports.', true)
ON CONFLICT (name) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  description = EXCLUDED.description,
  is_system = EXCLUDED.is_system;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'students', '{"create","read","update"}'::text[]
FROM roles r
WHERE r.name = 'receptionist'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'visitors', '{"create","read","update","checkout"}'::text[]
FROM roles r
WHERE r.name = 'receptionist'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'appointments', '{"create","read","update","cancel"}'::text[]
FROM roles r
WHERE r.name = 'receptionist'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'documents', '{"create","read","issue","archive"}'::text[]
FROM roles r
WHERE r.name = 'receptionist'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'fees', '{"create","read","collect","reconcile","refund"}'::text[]
FROM roles r
WHERE r.name = 'accountant'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'expenses', '{"create","read","update","approve"}'::text[]
FROM roles r
WHERE r.name = 'accountant'
ON CONFLICT DO NOTHING;

INSERT INTO permissions (role_id, school_id, resource, actions)
SELECT r.id, NULL, 'finance_reports', '{"read","export"}'::text[]
FROM roles r
WHERE r.name = 'accountant'
ON CONFLICT DO NOTHING;
