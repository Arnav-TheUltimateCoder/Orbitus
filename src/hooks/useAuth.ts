"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";

export interface OrbUser {
  id: string;            // users.id (our table)
  authId: string;        // Supabase auth.users.id
  schoolId: string;
  email: string;
  phone: string | null;
  fullName: string;
  avatarUrl: string | null;
  role: "admin" | "teacher" | "parent" | "student" | "staff" | "driver" | "receptionist" | "accountant";
  designation: string | null;
  isActive: boolean;
}

interface AuthState {
  /** Supabase Auth session */
  session: Session | null;
  /** Orbitus user profile (from our users table) */
  user: OrbUser | null;
  /** True while checking session / loading profile */
  loading: boolean;
  /** Auth error message */
  error: string | null;
}

/**
 * Core authentication hook for Orbitus.
 *
 * On mount, checks for an existing Supabase Auth session.
 * If authenticated, fetches the user's profile from our `users` table
 * (which contains role, school_id, etc.).
 *
 * Returns sign-in, sign-up, sign-out helpers plus the authenticated user.
 */
export function useAuth() {
  const [state, setState] = useState<AuthState>({
    session: null,
    user: null,
    loading: true,
    error: null,
  });

  // Fetch Orbitus user profile from our users table, keyed by auth_id
  const fetchProfile = useCallback(async (authId: string) => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("id, school_id, email, phone, full_name, avatar_url, role, designation, is_active")
        .eq("auth_id", authId)
        .single();

      if (error || !data) {
        console.warn("[Orbitus Auth] No user profile found for auth_id:", authId);
        return null;
      }

      const orbUser: OrbUser = {
        id: data.id,
        authId,
        schoolId: data.school_id,
        email: data.email || "",
        phone: data.phone,
        fullName: data.full_name,
        avatarUrl: data.avatar_url,
        role: data.role,
        designation: data.designation,
        isActive: data.is_active,
      };
      return orbUser;
    } catch (e) {
      console.error("[Orbitus Auth] Profile fetch failed:", e);
      return null;
    }
  }, []);

  // Initialize: check existing session
  useEffect(() => {
    let mounted = true;

    async function init() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!mounted) return;

      if (session?.user) {
        const profile = await fetchProfile(session.user.id);
        if (!mounted) return;
        setState({ session, user: profile, loading: false, error: null });
      } else {
        setState({ session: null, user: null, loading: false, error: null });
      }
    }

    init();

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;
        if (session?.user) {
          const profile = await fetchProfile(session.user.id);
          if (!mounted) return;
          setState({ session, user: profile, loading: false, error: null });
        } else {
          setState({ session: null, user: null, loading: false, error: null });
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Sign in with email + password
  const signIn = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }));
    }
    // onAuthStateChange will handle the rest
  }, []);

  // Sign up with email + password (for onboarding)
  const signUp = useCallback(async (email: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }));
    }
  }, []);

  // Sign in with Google OAuth
  const signInWithGoogle = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
    if (error) {
      setState((s) => ({ ...s, loading: false, error: error.message }));
    }
  }, []);

  // Sign out
  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setState({ session: null, user: null, loading: false, error: null });
  }, []);

  return {
    ...state,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    isAuthenticated: !!state.session && !!state.user,
    isDemo: !state.session,  // true when using dev role-switcher without real auth
  };
}
