import { FormEvent, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import { PSM_IMAGES } from '../data/psmData';
import {
  AdminAuthStatus,
  AdminSessionUser,
  claimAdminAccount,
  fetchAdminAuthStatus,
  loginAdmin,
} from '../utils/adminApi';
import { lockBodyScroll } from '../utils/scrollLock';
import { ResilientImage } from './ResilientImage';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (token: string, admin: AdminSessionUser) => void;
}

export function AdminLoginModal({
  open,
  onClose,
  onAuthenticated,
}: AdminLoginModalProps) {
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const unlock = lockBodyScroll();
    setError('');
    setPassword('');
    setConfirmPassword('');
    setLoadingStatus(true);

    let active = true;
    fetchAdminAuthStatus()
      .then((res) => {
        if (!active) return;
        setStatus(res);
        setEmail((prev) => prev || (res.configured ? '' : res.expectedEmailHint));
      })
      .catch(() => {
        if (!active) return;
        setStatus({ configured: true, envManaged: false, expectedEmailHint: '' });
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      unlock();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const isFirstRunClaim = status !== null && !status.configured;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both Gmail address and password.');
      return;
    }

    if (isFirstRunClaim && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = isFirstRunClaim
        ? await claimAdminAccount({ email: trimmedEmail, password })
        : await loginAdmin({ email: trimmedEmail, password });
      onAuthenticated(result.token, result.admin);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="psm-admin-login-title"
      className="fixed inset-0 z-[80] bg-primary/55 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="adm-card-open w-full max-w-[440px] bg-surface-container border border-outline rounded-[26px] shadow-[0_32px_90px_-24px_rgba(9,26,50,0.6)] overflow-hidden">
        <div className="adm-bar-shimmer h-1.5 w-full" aria-hidden="true" />

        <div className="p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-surface border border-outline p-1 shrink-0 overflow-hidden">
                <ResilientImage
                  src={PSM_IMAGES.logo}
                  alt="PSM Mirpurkhas Crest"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="min-w-0">
                <span className="font-label text-[10px] uppercase tracking-[1px] text-accent font-bold block">
                  {isFirstRunClaim ? 'First-Run Admin Setup' : 'PSM Admin Access'}
                </span>
                <h2
                  id="psm-admin-login-title"
                  className="font-display text-xl sm:text-2xl font-black uppercase text-on-surface leading-tight"
                >
                  {isFirstRunClaim ? 'Activate Admin Account' : 'Admin Login'}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close login modal"
              className="ios-tap inline-flex items-center justify-center w-9 h-9 rounded-full border border-outline bg-surface text-on-surface hover:border-primary hover:text-primary transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {loadingStatus ? (
            <div className="py-8 text-center font-body text-sm text-on-surface-variant">
              Checking admin authentication status...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {isFirstRunClaim && (
                <div className="rounded-xl bg-accent/10 border border-accent/25 p-3.5 text-xs font-body text-on-surface leading-relaxed">
                  Set the password once for <strong className="text-primary">{status.expectedEmailHint}</strong>. Once saved, it is hashed securely on the server and standard Gmail + Password login applies.
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                  Gmail Address
                </span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoFocus
                    autoComplete="email"
                    placeholder="Enter admin Gmail address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                  {isFirstRunClaim ? 'Create Password' : 'Password'}
                </span>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete={isFirstRunClaim ? 'new-password' : 'current-password'}
                    placeholder={isFirstRunClaim ? 'Create admin password' : 'Enter password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {isFirstRunClaim && (
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                    Confirm Password
                  </span>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      placeholder="Re-enter admin password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-outline bg-surface font-body text-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                </label>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#B3261E]/10 border border-[#B3261E]/30 px-3.5 py-2.5 font-body text-xs text-[#B3261E] font-medium"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="ios-tap mt-1 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-on-primary py-3 px-5 font-label text-xs uppercase tracking-wider font-bold hover:bg-[#163B6B] disabled:opacity-60 transition-colors cursor-pointer shadow-[0_12px_24px_-12px_rgba(15,41,74,0.55)]"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : isFirstRunClaim
                      ? 'Save Password & Open Admin Panel'
                      : 'Sign In to Admin Panel'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
