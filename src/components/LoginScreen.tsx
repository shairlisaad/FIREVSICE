import React, { useState } from 'react';
import { STAFF_PROFILE } from '../data/studioData';

interface LoginScreenProps {
  onLoginSuccess: (email: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState(STAFF_PROFILE.email);
  const [password, setPassword] = useState('StudioPass2025!');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showResetHelp, setShowResetHelp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Please enter a valid staff email address.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Please enter your studio portal password.');
      return;
    }
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      onLoginSuccess(trimmedEmail);
    }, 550);
  };

  return (
    <div className="bg-surface-container-lowest text-on-surface min-h-screen flex flex-col justify-center items-center p-4 sm:p-8 studio-grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-surface-container-lowest/40 to-surface-container-lowest" />

      <main className="relative z-10 w-full max-w-md">
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-xl bg-surface-container-high border border-outline-variant flex items-center justify-center mb-4">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-2xl">
                movie_edit
              </span>
            </div>
            <h1 className="text-[22px] leading-[30px] font-semibold tracking-[-0.01em] text-on-surface">
              Creative Studio Intake
            </h1>
            <p className="text-[13px] leading-[20px] text-on-surface-variant mt-1.5">
              Internal broadcast &amp; media production request portal
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div>
              <label
                className="block text-[12px] leading-[16px] tracking-[0.01em] font-medium text-on-surface-variant mb-2"
                htmlFor="staffEmail"
              >
                Staff Email
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
                  mail
                </span>
                <input
                  autoComplete="email"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-2.5 text-[14px] leading-[22px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-inverse-primary focus:border-inverse-primary transition-colors duration-200"
                  id="staffEmail"
                  name="email"
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  className="block text-[12px] leading-[16px] tracking-[0.01em] font-medium text-on-surface-variant"
                  htmlFor="staffPassword"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetHelp((prev) => !prev)}
                  className="text-[11px] leading-[16px] tracking-[0.04em] font-semibold text-primary hover:text-primary-fixed transition-colors duration-200"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
                  lock
                </span>
                <input
                  autoComplete="current-password"
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-11 py-2.5 text-[14px] leading-[22px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-inverse-primary focus:border-inverse-primary transition-colors duration-200"
                  id="staffPassword"
                  name="password"
                  required
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors duration-200 p-1 rounded"
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {showResetHelp && (
              <div className="rounded-lg bg-surface-container border border-outline-variant px-3.5 py-2.5 text-[12px] leading-[18px] text-on-surface-variant">
                Use your Mediacorp SSO credentials or contact Broadcast IT Helpdesk (ext. 4410) to reset your studio portal password.
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg bg-error-container/40 border border-error/40 px-3.5 py-2.5 text-[12px] leading-[18px] text-error">
                {errorMsg}
              </div>
            )}

            <div className="pt-2">
              <button
                className="w-full bg-inverse-primary hover:bg-primary-container text-on-surface hover:text-on-primary-container font-medium text-[14px] leading-[20px] py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-70"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined text-lg animate-spin">
                      progress_activity
                    </span>
                    <span>Signing In...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Studio Portal</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-outline-variant flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span className="text-[11px] leading-[16px] tracking-[0.04em] font-semibold text-on-surface-variant">
                Studio Network Online
              </span>
            </div>
            <span className="text-[11px] leading-[16px] tracking-[0.04em] font-semibold text-outline">
              Mediacorp Internal
            </span>
          </div>
        </div>
      </main>
    </div>
  );
};
