/**
 * @file index.ts
 * @module @monirabbit/sdk
 * @description MoniRabbit Client & Server SDK — Universal Access Control & Gatekeeper
 *
 * Provides drop-in access control, license enforcement, lightweight hardware/device
 * fingerprinting, and automatic redirection for Orbitus, EduConso, Momentum, and any
 * web or server applications governed by the MoniRabbit Control Plane.
 *
 * @example
 * // 1. Client-Side React Application (Vite / Next.js Client Component):
 * import { useAccessGuard } from '@monirabbit/sdk';
 * import { supabase } from '@/lib/supabase';
 * import { useUser } from '@/hooks/useUser';
 *
 * export function ProtectedFeature() {
 *   const { user } = useUser();
 *   const { isAllowed, isLoading, plan, reason, recheck } = useAccessGuard({
 *     appId: 'orbitus',
 *     userEmail: user?.email,
 *     supabaseClient: supabase,
 *     onDeniedRedirect: '/upgrade',
 *     autoRedirect: true,
 *   });
 *
 *   if (isLoading) return <div>Checking authorization...</div>;
 *   if (!isAllowed) return <div>Access restricted ({reason}).</div>;
 *   return <div>Protected Dashboard — Plan: {plan}</div>;
 * }
 *
 * @example
 * // 2. Server-Side Route Guard (Next.js App Router / Node.js / Edge Function):
 * import { verifyAccessServer } from '@monirabbit/sdk';
 * import { createClient } from '@supabase/supabase-js';
 *
 * export async function GET(request: Request) {
 *   const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
 *   const authResult = await verifyAccessServer({
 *     supabaseClient: supabase,
 *     email: 'member@company.com',
 *     appId: 'momentum',
 *     ipAddress: request.headers.get('x-forwarded-for') || undefined,
 *     endpoint: '/api/protected',
 *   });
 *
 *   if (!authResult.allowed) {
 *     return new Response(JSON.stringify({ error: authResult.reason }), { status: 403 });
 *   }
 *   return new Response(JSON.stringify({ status: 'ok', plan: authResult.plan }));
 * }
 *
 * @example
 * // 3. Device Fingerprint Inspection:
 * import { getDeviceFingerprint } from '@monirabbit/sdk';
 * const deviceId = getDeviceFingerprint();
 * console.log('Current device fingerprint:', deviceId);
 *
 * @license Proprietary - MoniRabbit Control Plane
 */

export {
  // React Hook
  useAccessGuard,

  // Device Fingerprinting
  getDeviceFingerprint,

  // Standalone Verification Helpers
  verifyAccessClient,
  verifyAccessServer,
} from './useAccessGuard';

export type {
  // Core Types & Enums
  LicensePlan,
  BlockReason,
  AccessCheckResult,
  SupabaseLikeClient,

  // Hook Config & Return Types
  AccessGuardConfig,
  UseAccessGuardReturn,

  // Standalone Verification Parameter Types
  VerifyAccessServerParams,
  VerifyAccessClientParams,
} from './useAccessGuard';
