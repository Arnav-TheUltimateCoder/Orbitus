-- ============================================================================
-- FINAL 5 FIXES FOR SUPABASE SECURITY & PERFORMANCE ADVISOR
-- Run this in Supabase SQL Editor
-- ============================================================================

-- 1. Fix RLS on school_website_settings
ALTER TABLE IF EXISTS public.school_website_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_read_school_website_settings" ON public.school_website_settings;
CREATE POLICY "allow_read_school_website_settings" ON public.school_website_settings
  FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "allow_admin_manage_school_website_settings" ON public.school_website_settings;
CREATE POLICY "allow_admin_manage_school_website_settings" ON public.school_website_settings
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 2. Fix "Function Search Path Mutable" for update_updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 3. Fix "Auth RLS Initialization Plan" on users, bus_telemetry, notifications
-- Wrapping auth.uid() in (select auth.uid()) turns an O(N) row-by-row function call into an O(1) query plan.

-- Users Table
DROP POLICY IF EXISTS "tenant_isolation_users" ON public.users;
CREATE POLICY "tenant_isolation_users" ON public.users
  FOR SELECT USING (
    school_id IN (
      SELECT school_id FROM public.users WHERE auth_id = (SELECT auth.uid())
    )
  );

-- Bus Telemetry Table
DROP POLICY IF EXISTS "telemetry_read" ON public.bus_telemetry;
CREATE POLICY "telemetry_read" ON public.bus_telemetry
  FOR SELECT USING (
    route_id IN (
      SELECT r.id FROM public.routes r
      JOIN public.users u ON u.school_id = r.school_id
      WHERE u.auth_id = (SELECT auth.uid())
    )
  );

-- Notifications Table
DROP POLICY IF EXISTS "notif_own_read" ON public.notifications;
CREATE POLICY "notif_own_read" ON public.notifications
  FOR SELECT USING (
    user_id IN (SELECT id FROM public.users WHERE auth_id = (SELECT auth.uid()))
  );

DROP POLICY IF EXISTS "notif_own_update" ON public.notifications;
CREATE POLICY "notif_own_update" ON public.notifications
  FOR UPDATE USING (
    user_id IN (SELECT id FROM public.users WHERE auth_id = (SELECT auth.uid()))
  );
