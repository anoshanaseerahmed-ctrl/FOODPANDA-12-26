import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';

const AuthContext = createContext(null);
const LOCAL_ADMIN_USER_KEY = 'onebite_demo_auth_user_v1';

async function syncUserRoleInDatabase(authUser, desiredRole = null, fullNameOverride = '') {
  if (!isSupabaseConfigured || !supabase || !authUser) return null;

  const fallbackName =
    fullNameOverride ||
    authUser.user_metadata?.full_name ||
    authUser.email?.split('@')[0] ||
    '1Bite User';

  // Check existing record in `users` table first
  const { data: existing, error: selectError } = await supabase
    .from('users')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (!selectError) {
    const resolvedRole = desiredRole || existing?.role || authUser.user_metadata?.role || 'customer';
    const payload = {
      id: authUser.id,
      email: authUser.email,
      full_name: existing?.full_name || fallbackName,
      role: resolvedRole,
    };

    if (!existing || (desiredRole && existing.role !== desiredRole)) {
      const { data: upserted, error: upsertError } = await supabase
        .from('users')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();
      if (!upsertError && upserted) return upserted;
    }
    return existing || payload;
  }

  // Graceful fallback if project used `profiles` table instead of `users`
  const { data: existingProfile, error: profileErr } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (!profileErr) {
    const resolvedRole =
      desiredRole || existingProfile?.role || authUser.user_metadata?.role || 'customer';
    const payload = {
      id: authUser.id,
      email: authUser.email,
      full_name: existingProfile?.full_name || fallbackName,
      role: resolvedRole,
    };
    if (!existingProfile || (desiredRole && existingProfile.role !== desiredRole)) {
      const { data: upsertedProfile } = await supabase
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();
      if (upsertedProfile) return upsertedProfile;
    }
    return existingProfile || payload;
  }

  return {
    id: authUser.id,
    email: authUser.email,
    full_name: fallbackName,
    role: desiredRole || authUser.user_metadata?.role || 'customer',
    dbWarning:
      'Could not sync with public.users table. Make sure you ran supabase/schema.sql in Supabase SQL Editor.',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initAuth() {
      if (!isSupabaseConfigured || !supabase) {
        try {
          const saved = localStorage.getItem(LOCAL_ADMIN_USER_KEY);
          if (saved && active) {
            const parsed = JSON.parse(saved);
            setUser(parsed);
            setProfile(parsed);
          }
        } catch {
          // Ignore storage error
        }
        if (active) setAuthLoading(false);
        return;
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user && active) {
        setUser(session.user);
        const synced = await syncUserRoleInDatabase(session.user);
        if (active) setProfile(synced);
      }
      if (active) setAuthLoading(false);
    }

    initAuth();

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (session?.user) {
        setUser(session.user);
        const synced = await syncUserRoleInDatabase(session.user);
        if (active) setProfile(synced);
      } else {
        setUser(null);
        setProfile(null);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function signIn({ email, password }) {
    if (!isSupabaseConfigured || !supabase) {
      const localUser = {
        id: 'demo-user',
        email: email.trim(),
        full_name: email.split('@')[0] || 'Admin',
        role: 'admin',
      };
      localStorage.setItem(LOCAL_ADMIN_USER_KEY, JSON.stringify(localUser));
      setUser(localUser);
      setProfile(localUser);
      return { user: localUser, profile: localUser, needsConfirmation: false };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const synced = await syncUserRoleInDatabase(data.user);
    setUser(data.user);
    setProfile(synced);
    return { user: data.user, profile: synced, needsConfirmation: false };
  }

  async function signUp({ email, password, fullName, assignAdmin = false }) {
    const role = assignAdmin ? 'admin' : 'customer';

    if (!isSupabaseConfigured || !supabase) {
      const localUser = {
        id: 'demo-user',
        email: email.trim(),
        full_name: fullName?.trim() || email.split('@')[0] || 'Admin',
        role,
      };
      localStorage.setItem(LOCAL_ADMIN_USER_KEY, JSON.stringify(localUser));
      setUser(localUser);
      setProfile(localUser);
      return { user: localUser, profile: localUser, needsConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName?.trim() || email.split('@')[0],
          role,
        },
      },
    });
    if (error) throw error;

    if (data.user && data.session) {
      const synced = await syncUserRoleInDatabase(data.user, role, fullName);
      setUser(data.user);
      setProfile(synced);
      return { user: data.user, profile: synced, needsConfirmation: false };
    }

    return {
      user: data.user,
      profile: null,
      needsConfirmation: true,
    };
  }

  async function signInAsAdmin({ email, password, fullName }) {
    if (!isSupabaseConfigured || !supabase) {
      return signUp({
        email: email || 'admin@1bite.pk',
        password,
        fullName: fullName || '1Bite Admin',
        assignAdmin: true,
      });
    }

    const cleanEmail = email.trim();
    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

    if (!signInError && signInData?.user) {
      await supabase.auth.updateUser({ data: { role: 'admin' } }).catch(() => {});
      const synced = await syncUserRoleInDatabase(signInData.user, 'admin', fullName);
      setUser(signInData.user);
      setProfile(synced);
      return { user: signInData.user, profile: synced, needsConfirmation: false };
    }

    // If invalid credentials because user isn't registered yet, try creating the admin user
    const looksUnregistered =
      signInError?.message?.toLowerCase().includes('invalid login credentials');

    if (!looksUnregistered) {
      throw signInError;
    }

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: fullName?.trim() || cleanEmail.split('@')[0] || '1Bite Admin',
          role: 'admin',
        },
      },
    });

    if (signUpError) throw signUpError;

    if (signUpData.user && signUpData.session) {
      const synced = await syncUserRoleInDatabase(signUpData.user, 'admin', fullName);
      setUser(signUpData.user);
      setProfile(synced);
      return { user: signUpData.user, profile: synced, needsConfirmation: false };
    }

    return {
      user: signUpData.user,
      profile: null,
      needsConfirmation: true,
    };
  }

  async function promoteCurrentUserToAdmin() {
    if (!user) return null;
    if (!isSupabaseConfigured || !supabase) {
      const next = { ...profile, role: 'admin' };
      localStorage.setItem(LOCAL_ADMIN_USER_KEY, JSON.stringify(next));
      setProfile(next);
      return next;
    }
    await supabase.auth.updateUser({ data: { role: 'admin' } }).catch(() => {});
    const synced = await syncUserRoleInDatabase(user, 'admin');
    setProfile(synced);
    return synced;
  }

  async function signOut() {
    if (!isSupabaseConfigured || !supabase) {
      localStorage.removeItem(LOCAL_ADMIN_USER_KEY);
      setUser(null);
      setProfile(null);
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }

  const isAdmin = profile?.role === 'admin' || user?.user_metadata?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authLoading,
        isSupabaseConfigured,
        signIn,
        signUp,
        signInAsAdmin,
        promoteCurrentUserToAdmin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
