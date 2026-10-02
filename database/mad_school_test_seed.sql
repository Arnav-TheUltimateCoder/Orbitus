-- MAD School test tenant
-- Run after database/schema.sql and database/seed.sql in the Supabase SQL editor.
-- Creates exactly one real Supabase Auth account for end-to-end testing.
--
-- Sign-in: admin@madschool.orbitus
-- Password: OrbitusTest!2026

INSERT INTO public.schools (id, name, slug, city)
VALUES (
  '33333333-3333-4333-8333-333333333333',
  'MAD School',
  'mad-school',
  'Pune'
)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city;

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  '33333333-0000-4000-8000-000000000001',
  'authenticated', 'authenticated',
  'admin@madschool.orbitus',
  crypt('OrbitusTest!2026', gen_salt('bf')),
  timezone('utc', now()),
  jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'), 'role', 'admin', 'school_id', '33333333-3333-4333-8333-333333333333'),
  jsonb_build_object('full_name', 'MAD School Test Admin'),
  timezone('utc', now()), timezone('utc', now()), '', '', '', ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  raw_app_meta_data = EXCLUDED.raw_app_meta_data,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  updated_at = timezone('utc', now());

INSERT INTO auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
)
VALUES (
  '33333333-0000-4000-8000-000000000001',
  '33333333-0000-4000-8000-000000000001',
  '33333333-0000-4000-8000-000000000001',
  jsonb_build_object('sub', '33333333-0000-4000-8000-000000000001', 'email', 'admin@madschool.orbitus'),
  'email', timezone('utc', now()), timezone('utc', now()), timezone('utc', now())
)
ON CONFLICT (provider_id, provider) DO UPDATE SET
  identity_data = EXCLUDED.identity_data,
  updated_at = timezone('utc', now());

INSERT INTO public.users (id, auth_id, school_id, role, email, full_name, is_active)
VALUES (
  '33333333-0000-4000-8000-000000000001',
  '33333333-0000-4000-8000-000000000001',
  '33333333-3333-4333-8333-333333333333',
  'admin',
  'admin@madschool.orbitus',
  'MAD School Test Admin',
  true
)
ON CONFLICT (id) DO UPDATE SET
  auth_id = EXCLUDED.auth_id,
  school_id = EXCLUDED.school_id,
  role = EXCLUDED.role,
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name;
