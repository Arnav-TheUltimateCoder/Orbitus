/**
 * @file useAccessGuard.ts
 * @description MoniRabbit Client SDK & Access Control Guard.
 * Provides unified access verification, hardware/browser fingerprinting,
 * React lifecycle hooks, and server-side route protection for Orbitus, EduConso,
 * Momentum, and next-generation applications.
 *
 * @license Proprietary - MoniRabbit Control Plane
 */

import { useState, useEffect, useCallback, useRef } from 'react';

/* ========================================================================== */
/*                             TYPES & INTERFACES                             */
/* ========================================================================== */

/**
 * Valid license tiers recognized by MoniRabbit Control Plane.
 */
export type LicensePlan = 'free' | 'trial' | 'pro' | 'enterprise' | string;

/**
 * Standard access decision reason codes returned by verify_access RPC.
 */
export type BlockReason =
  | 'ACCESS_GRANTED'
  | 'ACTIVE_LICENSE'
  | 'UNAUTHENTICATED'
  | 'NO_LICENSE'
  | 'LICENSE_NOT_FOUND'
  | 'LICENSE_REVOKED'
  | 'LICENSE_EXPIRED'
  | 'LICENSE_UNPAID'
  | 'APP_INACTIVE'
  | 'APP_NOT_FOUND'
  | 'DEVICE_LIMIT_EXCEEDED'
  | 'INVALID_PARAMS'
  | 'UNAUTHORIZED'
  | 'NETWORK_ERROR'
  | 'INTERNAL_ERROR'
  | string;

/**
 * Result returned by access verification functions and RPC responses.
 */
export interface AccessCheckResult {
  /** True if the user has an active, valid license for this application */
  allowed: boolean;
  /** The assigned license tier ('free' | 'trial' | 'pro' | 'enterprise') */
  plan: LicensePlan | null;
  /** Granular reason code for the decision */
  reason: BlockReason | string | null;
  /** Any technical error message if RPC or network failed */
  error?: string | null;
}

/**
 * Minimal structural interface for Supabase clients (works with @supabase/supabase-js v2
 * or custom wrapper clients without introducing heavy external version locks).
 */
export interface SupabaseLikeClient {
  rpc: (
    fn: string,
    args?: Record<string, unknown>,
    options?: { head?: boolean; count?: 'exact' | 'planned' | 'estimated' }
  ) => Promise<{ data: any; error: any }>;
  schema?: (schemaName: string) => {
    rpc: (
      fn: string,
      args?: Record<string, unknown>,
      options?: { head?: boolean; count?: 'exact' | 'planned' | 'estimated' }
    ) => Promise<{ data: any; error: any }>;
  };
}

/**
 * Configuration options for the `useAccessGuard` React hook.
 */
export interface AccessGuardConfig {
  /** Application unique identifier (e.g., 'orbitus', 'educonso', 'momentum') */
  appId: string;
  /** Authenticated user's email address (pass undefined while auth is resolving) */
  userEmail: string | null | undefined;
  /** Initialized Supabase client instance */
  supabaseClient: SupabaseLikeClient | any;
  /** URL to redirect to if access is denied (e.g., '/upgrade' or '/access-denied') */
  onDeniedRedirect?: string;
  /** Fallback URL if onDeniedRedirect is omitted */
  fallbackUrl?: string;
  /**
   * Whether to automatically navigate the browser when access is denied.
   * Defaults to true.
   */
  autoRedirect?: boolean;
  /** Endpoint or path name being accessed (defaults to window.location.pathname) */
  endpoint?: string;
  /** Custom device fingerprint override (if not provided, auto-generates lightweight hash) */
  customFingerprint?: string;
  /** Optional callback invoked when access is confirmed */
  onAllowed?: (result: AccessCheckResult) => void;
  /** Optional callback invoked when access is rejected */
  onDenied?: (result: AccessCheckResult) => void;
}

/**
 * State returned by the `useAccessGuard` hook.
 */
export interface UseAccessGuardReturn {
  /**
   * Access permission status:
   * - `null`: Verification is currently pending or user auth is resolving
   * - `true`: Access granted
   * - `false`: Access blocked/denied
   */
  isAllowed: boolean | null;
  /** Whether the access check is actively executing */
  isLoading: boolean;
  /** Current active plan ('free', 'trial', 'pro', 'enterprise', or null) */
  plan: LicensePlan | null;
  /** Machine-readable reason code */
  reason: BlockReason | string | null;
  /** Manually trigger re-verification (e.g. after user upgrades or reconnects) */
  recheck: () => Promise<AccessCheckResult>;
}

/**
 * Parameters for the standalone server-side access verifier.
 */
export interface VerifyAccessServerParams {
  /** Server Supabase client instance (service role or authenticated SSR client) */
  supabaseClient: SupabaseLikeClient | any;
  /** Email of the user requesting access */
  email: string;
  /** Target application identifier ('orbitus', 'educonso', etc.) */
  appId: string;
  /** Optional device fingerprint (defaults to 'server-side-guard') */
  deviceFingerprint?: string;
  /** Route or API endpoint being requested */
  endpoint?: string;
  /** Optional client IP address passed from request headers */
  ipAddress?: string | null;
}

/**
 * Parameters for the standalone client-side access verifier.
 */
export interface VerifyAccessClientParams {
  /** Initialized Supabase client */
  supabaseClient: SupabaseLikeClient | any;
  /** Authenticated user email */
  email: string;
  /** Target application identifier */
  appId: string;
  /** Optional custom fingerprint (defaults to auto-computed browser fingerprint) */
  deviceFingerprint?: string;
  /** Route or API endpoint being requested (defaults to current pathname) */
  endpoint?: string;
}

/* ========================================================================== */
/*                         DEVICE FINGERPRINT ENGINE                          */
/* ========================================================================== */

/** Cache keys used for persistent browser fingerprinting */
const FP_CACHE_KEY = '__monirabbit_dfp_v1__';
let memoryFingerprintCache: string | null = null;

/**
 * Fast 64-bit string hasher (cyrb53 / FNV-1a hybrid).
 * Deterministically produces an alphanumeric hex hash without external packages.
 */
function fastHash(str: string, seed = 0): string {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c64e6d ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const high = (2097151 & h2).toString(16).padStart(6, '0');
  const low = (h1 >>> 0).toString(16).padStart(8, '0');
  return `${high}${low}`;
}

/**
 * Off-screen canvas rendering probe.
 * Different GPUs, fonts, antialiasing engines, and platforms render
 * subtly distinct pixel buffers, creating a stable signature.
 */
function getCanvasProbe(): string {
  if (typeof document === 'undefined') return 'canvas-ssr';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'canvas-unsupported';

    // Complex geometry, gradient, and text rendering
    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial', 'Helvetica', sans-serif";
    ctx.fillStyle = '#f60';
    ctx.fillRect(120, 1, 62, 20);

    ctx.fillStyle = '#069';
    ctx.fillText('MoniRabbit🔒ControlPlane', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('MoniRabbit🔒ControlPlane', 4, 17);

    // Geometry overlay
    ctx.beginPath();
    ctx.arc(50, 35, 18, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    return canvas.toDataURL();
  } catch {
    return 'canvas-blocked';
  }
}

/**
 * Collects stable browser signals without inspecting personal identifiers.
 */
function collectBrowserEntropy(): string {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'server-env';
  }

  const nav = navigator;
  const screenObj = typeof screen !== 'undefined' ? screen : null;

  const entropySignals: (string | number | boolean | null | undefined)[] = [
    nav.userAgent,
    nav.language,
    (nav.languages || []).join(','),
    nav.hardwareConcurrency || 0,
    nav.maxTouchPoints || 0,
    nav.platform || '',
    nav.vendor || '',
    screenObj ? `${screenObj.width}x${screenObj.height}x${screenObj.colorDepth}x${screenObj.pixelDepth}` : 'no-screen',
    typeof window.devicePixelRatio === 'number' ? window.devicePixelRatio : 1,
    Intl?.DateTimeFormat ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'no-tz',
    new Date().getTimezoneOffset(),
    typeof window.sessionStorage !== 'undefined' ? '1' : '0',
    typeof window.localStorage !== 'undefined' ? '1' : '0',
    typeof window.indexedDB !== 'undefined' ? '1' : '0',
    getCanvasProbe(),
  ];

  return entropySignals.join('|||');
}

/**
 * Generates and caches a lightweight, privacy-preserving device fingerprint.
 *
 * Caching strategy:
 * 1. Returns in-memory cache if present.
 * 2. Checks browser `sessionStorage`.
 * 3. Checks browser `localStorage`.
 * 4. Gathers hardware/browser entropy, hashes it into a deterministic string (`mr_dev_<hash>`),
 *    and persists it across storage layers.
 *
 * @returns {string} Safe, deterministic device fingerprint.
 *
 * @example
 * ```ts
 * import { getDeviceFingerprint } from '@monirabbit/sdk';
 * const deviceId = getDeviceFingerprint();
 * console.log('Current device identifier:', deviceId);
 * ```
 */
export function getDeviceFingerprint(): string {
  // 1. In-memory cache hit
  if (memoryFingerprintCache) {
    return memoryFingerprintCache;
  }

  // 2. SSR safety check
  if (typeof window === 'undefined') {
    return 'server-runtime-node';
  }

  // 3. Try reading from sessionStorage
  try {
    const sessionVal = window.sessionStorage?.getItem(FP_CACHE_KEY);
    if (sessionVal) {
      memoryFingerprintCache = sessionVal;
      return sessionVal;
    }
  } catch {
    // Storage access may be restricted by iframe or private browsing
  }

  // 4. Try reading from localStorage
  try {
    const localVal = window.localStorage?.getItem(FP_CACHE_KEY);
    if (localVal) {
      memoryFingerprintCache = localVal;
      try {
        window.sessionStorage?.setItem(FP_CACHE_KEY, localVal);
      } catch {
        /* ignore */
      }
      return localVal;
    }
  } catch {
    // Storage access may be restricted
  }

  // 5. Compute fresh fingerprint
  const rawEntropy = collectBrowserEntropy();
  const hash1 = fastHash(rawEntropy, 1337);
  const hash2 = fastHash(rawEntropy, 9999);
  const computedFingerprint = `mr_dev_${hash1}${hash2}`;

  memoryFingerprintCache = computedFingerprint;

  // 6. Cache into sessionStorage & localStorage
  try {
    window.sessionStorage?.setItem(FP_CACHE_KEY, computedFingerprint);
  } catch {
    /* ignore */
  }

  try {
    window.localStorage?.setItem(FP_CACHE_KEY, computedFingerprint);
  } catch {
    /* ignore */
  }

  return computedFingerprint;
}

/* ========================================================================== */
/*                           RPC DISPATCH ENGINE                              */
/* ========================================================================== */

/**
 * Internal RPC invoker with fallback handling.
 * Attempts execution against the isolated `control_plane` schema first,
 * falling back to root RPC if schema routing is handled transparently.
 */
async function callVerifyAccessRpc(
  client: SupabaseLikeClient | any,
  params: {
    p_email: string;
    p_app_id: string;
    p_device_fingerprint: string;
    p_endpoint: string;
    p_ip?: string | null;
  }
): Promise<{ data: any; error: any }> {
  if (!client) {
    return {
      data: null,
      error: { message: 'MoniRabbit SDK: Supabase client instance is undefined or null' },
    };
  }

  // Strategy 1: Targeted schema call (recommended when control_plane is exposed in API)
  if (typeof client.schema === 'function') {
    try {
      const response = await client.schema('control_plane').rpc('verify_access', params);
      if (!response.error) {
        return response;
      }
      // If error is code PGRST106 (schema not exposed) or PGRST202 (function not found in schema),
      // attempt default schema fallback
      if (
        response.error.code === 'PGRST106' ||
        response.error.code === 'PGRST202' ||
        response.error.message?.includes('schema')
      ) {
        if (typeof client.rpc === 'function') {
          return await client.rpc('verify_access', params);
        }
      }
      return response;
    } catch {
      // Fallback below
    }
  }

  // Strategy 2: Default RPC invocation
  if (typeof client.rpc === 'function') {
    return await client.rpc('verify_access', params);
  }

  return {
    data: null,
    error: { message: 'MoniRabbit SDK: Supplied client does not implement the .rpc() method' },
  };
}

/**
 * Normalizes RPC output payload into standard AccessCheckResult.
 */
function parseRpcResponse(data: any, error: any): AccessCheckResult {
  if (error) {
    return {
      allowed: false,
      plan: null,
      reason: 'INTERNAL_ERROR',
      error: error.message || 'RPC communication failure',
    };
  }

  let payload = data;
  if (typeof data === 'string') {
    try {
      payload = JSON.parse(data);
    } catch {
      payload = null;
    }
  }

  if (!payload || typeof payload !== 'object') {
    return {
      allowed: false,
      plan: null,
      reason: 'INVALID_PARAMS',
      error: 'Invalid response format from verify_access RPC',
    };
  }

  const allowed = Boolean(payload.allowed);
  const plan = (payload.plan ?? null) as LicensePlan | null;
  const reason = (payload.reason ?? (allowed ? 'ACCESS_GRANTED' : 'ACCESS_DENIED')) as BlockReason;

  return {
    allowed,
    plan,
    reason,
    error: null,
  };
}

/* ========================================================================== */
/*                      STANDALONE VERIFICATION HELPERS                       */
/* ========================================================================== */

/**
 * Standalone client verification helper.
 * Can be called outside React hooks (e.g., in state machines, vanilla TypeScript, or event handlers).
 *
 * @param {VerifyAccessClientParams} params
 * @returns {Promise<AccessCheckResult>}
 *
 * @example
 * ```ts
 * import { verifyAccessClient } from '@monirabbit/sdk';
 * import { supabase } from './supabaseClient';
 *
 * const result = await verifyAccessClient({
 *   supabaseClient: supabase,
 *   email: 'user@example.com',
 *   appId: 'orbitus',
 * });
 *
 * if (!result.allowed) {
 *   console.warn('Access denied reason:', result.reason);
 * }
 * ```
 */
export async function verifyAccessClient(
  params: VerifyAccessClientParams
): Promise<AccessCheckResult> {
  const {
    supabaseClient,
    email,
    appId,
    deviceFingerprint = getDeviceFingerprint(),
    endpoint = typeof window !== 'undefined' ? window.location.pathname : '/',
  } = params;

  if (!email || !appId) {
    return {
      allowed: false,
      plan: null,
      reason: 'INVALID_PARAMS',
      error: 'Both user email and appId are required for access verification',
    };
  }

  try {
    const { data, error } = await callVerifyAccessRpc(supabaseClient, {
      p_email: email.trim().toLowerCase(),
      p_app_id: appId.trim().toLowerCase(),
      p_device_fingerprint: deviceFingerprint,
      p_endpoint: endpoint,
      p_ip: null,
    });

    return parseRpcResponse(data, error);
  } catch (err: any) {
    return {
      allowed: false,
      plan: null,
      reason: 'NETWORK_ERROR',
      error: err?.message || 'Network exception during client verification',
    };
  }
}

/**
 * Standalone server-side verification helper.
 * Designed for Node.js, Next.js App Router (Server Components / Server Actions),
 * Next.js Middleware, and Netlify Edge Functions before rendering protected routes.
 *
 * @param {VerifyAccessServerParams} params
 * @returns {Promise<AccessCheckResult>}
 *
 * @example
 * ```ts
 * // In Next.js middleware.ts or app/(protected)/layout.tsx
 * import { verifyAccessServer } from '@monirabbit/sdk';
 * import { createServerSupabaseClient } from '@/lib/supabaseServer';
 *
 * export async function checkAccess(email: string, clientIp: string) {
 *   const supabase = createServerSupabaseClient();
 *   const access = await verifyAccessServer({
 *     supabaseClient: supabase,
 *     email,
 *     appId: 'momentum',
 *     ipAddress: clientIp,
 *     endpoint: '/api/v1/projects',
 *   });
 *
 *   if (!access.allowed) {
 *     throw new Error(`Forbidden: ${access.reason}`);
 *   }
 *   return access;
 * }
 * ```
 */
export async function verifyAccessServer(
  params: VerifyAccessServerParams
): Promise<AccessCheckResult> {
  const {
    supabaseClient,
    email,
    appId,
    deviceFingerprint = 'server-side-guard',
    endpoint = 'server-protected-route',
    ipAddress = null,
  } = params;

  if (!email || !appId) {
    return {
      allowed: false,
      plan: null,
      reason: 'INVALID_PARAMS',
      error: 'Missing required parameters: email and appId must not be empty.',
    };
  }

  try {
    const { data, error } = await callVerifyAccessRpc(supabaseClient, {
      p_email: email.trim().toLowerCase(),
      p_app_id: appId.trim().toLowerCase(),
      p_device_fingerprint: deviceFingerprint,
      p_endpoint: endpoint,
      p_ip: ipAddress,
    });

    return parseRpcResponse(data, error);
  } catch (err: any) {
    return {
      allowed: false,
      plan: null,
      reason: 'INTERNAL_ERROR',
      error: err?.message || 'Server-side verification exception',
    };
  }
}

/* ========================================================================== */
/*                          REACT ACCESS GUARD HOOK                           */
/* ========================================================================== */

/**
 * Executes a clean browser redirect to the specified destination with reason query.
 */
function executeBrowserRedirect(destination: string, reason: string | null): void {
  if (typeof window === 'undefined' || !destination) return;

  let targetUrl = destination;
  const encodedReason = encodeURIComponent(reason || 'access_denied');

  if (targetUrl.includes(':reason')) {
    targetUrl = targetUrl.replace(':reason', encodedReason);
  } else if (!targetUrl.includes('reason=')) {
    const separator = targetUrl.includes('?') ? '&' : '?';
    targetUrl = `${targetUrl}${separator}reason=${encodedReason}`;
  }

  // Navigate cleanly
  window.location.assign(targetUrl);
}

/**
 * Drop-in React hook for client-side access control across MoniRabbit-governed applications.
 *
 * Features:
 * - Generates & caches a lightweight browser/device fingerprint without heavy external packages.
 * - Invokes `control_plane.verify_access` RPC to check active app status, valid license, and device limits.
 * - Returns reactive state: `{ isAllowed, isLoading, plan, reason, recheck }`.
 * - If access is denied and `autoRedirect` is enabled (default), automatically redirects to
 *   the designated destination (e.g. `/upgrade` or `/access-denied?reason=...`).
 *
 * @param {AccessGuardConfig} config Configuration options
 * @returns {UseAccessGuardReturn} Reactive guard state and recheck method
 *
 * @example
 * ```tsx
 * import React from 'react';
 * import { useAccessGuard } from '@monirabbit/sdk';
 * import { supabase } from './lib/supabase';
 * import { useAuth } from './hooks/useAuth';
 *
 * export function ProtectedAppView() {
 *   const { user } = useAuth();
 *
 *   const { isAllowed, isLoading, plan, reason, recheck } = useAccessGuard({
 *     appId: 'orbitus',
 *     userEmail: user?.email,
 *     supabaseClient: supabase,
 *     onDeniedRedirect: '/upgrade',
 *     autoRedirect: true,
 *   });
 *
 *   if (isLoading) {
 *     return <div className="p-8 text-center">Verifying license & device limits...</div>;
 *   }
 *
 *   if (!isAllowed) {
 *     return (
 *       <div className="p-8 text-center text-rose-500">
 *         Access Denied ({reason}). Redirecting to upgrade...
 *       </div>
 *     );
 *   }
 *
 *   return (
 *     <div>
 *       <h1>Welcome to Orbitus ({plan} Tier)</h1>
 *       <button onClick={() => recheck()}>Refresh License</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAccessGuard(config: AccessGuardConfig): UseAccessGuardReturn {
  const {
    appId,
    userEmail,
    supabaseClient,
    onDeniedRedirect = '/access-denied',
    fallbackUrl,
    autoRedirect = true,
    endpoint,
    customFingerprint,
    onAllowed,
    onDenied,
  } = config;

  const [isAllowed, setIsAllowed] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [plan, setPlan] = useState<LicensePlan | null>(null);
  const [reason, setReason] = useState<BlockReason | string | null>(null);

  // References to keep callbacks and unmount tracking safe
  const isMountedRef = useRef(true);
  const configRef = useRef(config);
  configRef.current = config;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  /**
   * Main verification executor.
   */
  const performCheck = useCallback(async (): Promise<AccessCheckResult> => {
    // Case 1: Auth is still resolving
    if (userEmail === undefined) {
      if (isMountedRef.current) {
        setIsLoading(true);
      }
      return {
        allowed: false,
        plan: null,
        reason: 'UNAUTHENTICATED',
        error: 'Waiting for authenticated user session',
      };
    }

    // Case 2: User explicitly unauthenticated (null or empty string)
    if (userEmail === null || userEmail.trim() === '') {
      const unauthResult: AccessCheckResult = {
        allowed: false,
        plan: null,
        reason: 'UNAUTHENTICATED',
        error: 'No active user session',
      };

      if (isMountedRef.current) {
        setIsAllowed(false);
        setIsLoading(false);
        setPlan(null);
        setReason('UNAUTHENTICATED');
      }

      if (autoRedirect) {
        const dest = onDeniedRedirect || fallbackUrl || '/access-denied';
        executeBrowserRedirect(dest, 'UNAUTHENTICATED');
      }

      if (onDenied) {
        onDenied(unauthResult);
      }

      return unauthResult;
    }

    // Case 3: Email is available, perform verification
    if (isMountedRef.current) {
      setIsLoading(true);
    }

    const currentPath =
      endpoint || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const fingerprint = customFingerprint || getDeviceFingerprint();

    const result = await verifyAccessClient({
      supabaseClient,
      email: userEmail,
      appId,
      deviceFingerprint: fingerprint,
      endpoint: currentPath,
    });

    if (isMountedRef.current) {
      setIsAllowed(result.allowed);
      setPlan(result.plan);
      setReason(result.reason);
      setIsLoading(false);
    }

    if (result.allowed) {
      if (onAllowed) {
        onAllowed(result);
      }
    } else {
      if (onDenied) {
        onDenied(result);
      }
      if (autoRedirect) {
        const dest = onDeniedRedirect || fallbackUrl || '/access-denied';
        executeBrowserRedirect(dest, result.reason);
      }
    }

    return result;
  }, [
    appId,
    userEmail,
    supabaseClient,
    onDeniedRedirect,
    fallbackUrl,
    autoRedirect,
    endpoint,
    customFingerprint,
    onAllowed,
    onDenied,
  ]);

  // Execute check whenever userEmail or appId changes
  useEffect(() => {
    performCheck();
  }, [performCheck]);

  return {
    isAllowed,
    isLoading,
    plan,
    reason,
    recheck: performCheck,
  };
}
