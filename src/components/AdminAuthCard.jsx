import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { OneBiteLogo } from './OneBiteLogo.jsx';

export function AdminAuthCard() {
  const {
    user,
    profile,
    isAdmin,
    isSupabaseConfigured,
    signIn,
    signUp,
    signInAsAdmin,
    promoteCurrentUserToAdmin,
    signOut,
  } = useAuth();

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || password.length < 6) {
      setErrorMsg('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn({ email, password });
      } else {
        const res = await signUp({
          email,
          password,
          fullName,
          assignAdmin: true,
        });
        if (res.needsConfirmation) {
          setInfoMsg(
            'Account created! Check your email to confirm your address, or disable "Confirm email" in Supabase Auth settings for instant testing.'
          );
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  }

  async function handleQuickAdminSignIn() {
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim() || password.length < 6) {
      setErrorMsg(
        'Enter your admin email and a password (6+ chars), then click "Sign in as Admin".'
      );
      return;
    }

    setBusy(true);
    try {
      const res = await signInAsAdmin({ email, password, fullName });
      if (res.needsConfirmation) {
        setInfoMsg(
          'Admin account created! Confirm your email via the link sent to your inbox, then sign in.'
        );
      } else if (res.profile?.dbWarning) {
        setInfoMsg(res.profile.dbWarning);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not sign in as Admin.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePromoteSelf() {
    setBusy(true);
    setErrorMsg('');
    try {
      const updated = await promoteCurrentUserToAdmin();
      if (updated?.dbWarning) {
        setInfoMsg(updated.dbWarning);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Failed to assign admin role in users table.');
    } finally {
      setBusy(false);
    }
  }

  // Case: Signed in via Supabase Auth, but role is not 'admin' yet
  if (user && !isAdmin) {
    return (
      <main className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border border-amber-200 bg-white p-7 shadow-card space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F59E0B]/20 text-[#F59E0B]">
            <ShieldCheck className="h-7 w-7" />
          </div>

          <div>
            <h1 className="font-display text-2xl font-black text-[#1C1917]">
              Admin Role Required
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">
              Signed in as <strong className="text-[#1C1917]">{user.email}</strong> (role:{' '}
              <span className="font-bold text-[#E11D48]">{profile?.role || 'customer'}</span>).
            </p>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-2xl bg-rose-50 p-3 text-left text-xs font-semibold text-[#E11D48]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="flex items-start gap-2 rounded-2xl bg-amber-50 p-3 text-left text-xs font-semibold text-[#1C1917]">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#059669]" />
              <span>{infoMsg}</span>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={handlePromoteSelf}
              className="w-full rounded-full bg-[#E11D48] py-3 text-sm font-extrabold text-white shadow-pop hover:bg-rose-700 disabled:opacity-60"
            >
              {busy ? 'Assigning Admin Role...' : "Assign 'admin' Role & Enter Dashboard"}
            </button>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-300 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10 sm:py-14">
      <div className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex flex-col items-center text-center space-y-2">
          <OneBiteLogo size="md" />
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold ${
              isSupabaseConfigured
                ? 'bg-[#059669]/15 text-[#059669]'
                : 'bg-amber-100 text-[#1C1917]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isSupabaseConfigured ? 'Supabase Auth Required' : 'Demo Auth (LocalStorage)'}
          </span>
          <h1 className="font-display text-2xl font-black text-[#1C1917]">
            Admin Login / Sign Up
          </h1>
          <p className="text-xs text-stone-600 leading-relaxed">
            Sign in with Supabase Auth to manage 1Bite restaurants, menus, and live orders.
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 rounded-full bg-[#FFFBEB] p-1 border border-amber-200">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`rounded-full py-2 text-xs font-extrabold transition ${
              mode === 'signin'
                ? 'bg-[#E11D48] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className={`rounded-full py-2 text-xs font-extrabold transition ${
              mode === 'signup'
                ? 'bg-[#E11D48] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#1C1917]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-[#E11D48]">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-[#059669]">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="admin-fullname"
                className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <input
                  id="admin-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Anosha Ahmed"
                  className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 py-2.5 pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@1bite.pk"
                className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 py-2.5 pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold uppercase tracking-wide text-stone-600 mb-1"
            >
              Password
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                id="admin-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-amber-200 bg-[#FFFBEB]/50 py-2.5 pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#E11D48] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-[#1C1917] py-3 text-sm font-extrabold text-white transition hover:bg-stone-800 disabled:opacity-60"
          >
            {busy
              ? 'Authenticating...'
              : mode === 'signin'
              ? 'Sign In'
              : 'Sign Up & Assign Admin Role'}
          </button>
        </form>

        {/* Quick Sign in as Admin Flow */}
        <div className="border-t border-amber-100 pt-4 space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={handleQuickAdminSignIn}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] py-3 text-sm font-extrabold text-white shadow-pop transition hover:bg-rose-700 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            <span>Sign in as Admin (Auto-Create / Assign Role)</span>
          </button>
          <p className="text-center text-[11px] text-stone-500 leading-relaxed">
            Signs you in—or registers a new account if needed—and automatically assigns{' '}
            <code className="font-bold text-[#059669]">role = &apos;admin&apos;</code> in your{' '}
            <code className="font-bold">users</code> table.
          </p>
        </div>
      </div>
    </main>
  );
}
