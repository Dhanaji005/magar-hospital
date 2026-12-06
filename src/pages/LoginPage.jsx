import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  ClipboardList,
  Lock,
  Mail,
  Stethoscope,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { isSupabaseConfigured } from '../lib/supabase';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;
const LOCKOUT_STORAGE_KEY = 'magar_hms_login_lockout';

export default function LoginPage() {
  const [role, setRole] = useState('reception');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [failedAttempts, setFailedAttempts] = useState(() => {
    try {
      const raw = sessionStorage.getItem(LOCKOUT_STORAGE_KEY);
      return raw ? JSON.parse(raw).attempts || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [lockoutUntil, setLockoutUntil] = useState(() => {
    try {
      const raw = sessionStorage.getItem(LOCKOUT_STORAGE_KEY);
      return raw ? JSON.parse(raw).until || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const { login, auth } = useHospital();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth) {
      navigate(auth.role === 'reception' ? '/reception' : '/doctor', {
        replace: true,
      });
    }
  }, [auth, navigate]);

  useEffect(() => {
    const updateRemaining = () => {
      const diff = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (diff > 0) {
        setRemainingSeconds(diff);
      } else {
        setRemainingSeconds(0);
      }
    };

    updateRemaining();
    if (lockoutUntil <= Date.now()) return undefined;

    const timer = setInterval(updateRemaining, 1000);
    return () => clearInterval(timer);
  }, [lockoutUntil]);

  const isLocked = remainingSeconds > 0;

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
  };

  const recordFailedAttempt = () => {
    const nextAttempts = failedAttempts + 1;
    let nextUntil = 0;
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      const multiplier = Math.floor(nextAttempts / MAX_FAILED_ATTEMPTS);
      nextUntil = Date.now() + LOCKOUT_SECONDS * multiplier * 1000;
    }
    setFailedAttempts(nextAttempts);
    setLockoutUntil(nextUntil);
    try {
      sessionStorage.setItem(
        LOCKOUT_STORAGE_KEY,
        JSON.stringify({ attempts: nextAttempts, until: nextUntil })
      );
    } catch {
      // Ignore storage error
    }
  };

  const clearFailedAttempts = () => {
    setFailedAttempts(0);
    setLockoutUntil(0);
    try {
      sessionStorage.removeItem(LOCKOUT_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked || submitting) return;

    setError('');
    setSubmitting(true);

    try {
      const result = await login(role, email, password);
      if (result.ok) {
        clearFailedAttempts();
        navigate(result.user.role === 'reception' ? '/reception' : '/doctor', {
          replace: true,
        });
      } else {
        recordFailedAttempt();
        // Always show a generic authentication error message
        setError(
          result.rateLimited
            ? 'Too many login attempts. Please wait before trying again.'
            : 'Invalid login credentials. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Magar Hospital HMS
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Hospital Management Portal
            </p>
          </div>
        </div>

        {!isSupabaseConfigured && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Backend environment variables are not configured. Set{' '}
              <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code>.
            </span>
          </div>
        )}

        {/* Role Selector */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Select Portal Role
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRoleSwitch('reception')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                role === 'reception'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Reception
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('doctor')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                role === 'doctor'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              Doctor
            </button>
          </div>
        </div>

        {(error || isLocked) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isLocked
                ? `Too many failed login attempts. Please wait ${remainingSeconds}s before trying again.`
                : error}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Staff Email
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLocked || submitting}
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 disabled:bg-slate-100"
                placeholder="staff@magarhospital.com"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLocked || submitting}
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900 disabled:bg-slate-100"
                placeholder="Enter password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLocked || submitting || !isSupabaseConfigured}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {submitting
              ? 'Signing in...'
              : isLocked
                ? `Locked (${remainingSeconds}s)`
                : `Sign in to ${role === 'reception' ? 'Reception' : 'Doctor'} Dashboard`}
          </button>
        </form>
      </div>
    </div>
  );
}
