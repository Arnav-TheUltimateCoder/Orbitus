-- Migration 11: AllOrbit App Configuration & Cross-App Domain Events
-- Preserves UUID school_id multi-tenancy and strict RLS.

CREATE TABLE IF NOT EXISTS public.allorbit_app_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  app_id TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (school_id, app_id)
);

CREATE INDEX IF NOT EXISTS idx_allorbit_app_configs_school
  ON public.allorbit_app_configs (school_id);

ALTER TABLE public.allorbit_app_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS allorbit_app_configs_tenant_read ON public.allorbit_app_configs;
CREATE POLICY allorbit_app_configs_tenant_read
  ON public.allorbit_app_configs
  FOR SELECT
  USING (public.has_school_access(school_id));

DROP POLICY IF EXISTS allorbit_app_configs_admin_write ON public.allorbit_app_configs;
CREATE POLICY allorbit_app_configs_admin_write
  ON public.allorbit_app_configs
  FOR ALL
  USING (public.has_school_access(school_id))
  WITH CHECK (public.has_school_access(school_id));

CREATE TABLE IF NOT EXISTS public.allorbit_domain_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  source_app TEXT NOT NULL,
  correlation_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending',
  retry_count INT NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  UNIQUE (school_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_allorbit_domain_events_school_status
  ON public.allorbit_domain_events (school_id, status, created_at DESC);

ALTER TABLE public.allorbit_domain_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS allorbit_domain_events_tenant_access ON public.allorbit_domain_events;
CREATE POLICY allorbit_domain_events_tenant_access
  ON public.allorbit_domain_events
  FOR ALL
  USING (public.has_school_access(school_id))
  WITH CHECK (public.has_school_access(school_id));
