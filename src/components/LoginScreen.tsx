import React, { useState } from 'react';
import { signInWithGoogle } from '../firebase';

export const LoginScreen: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Sign-in popup was closed before completing authentication.');
      } else if (msg.includes('popup-blocked')) {
        setErrorMsg('Please allow popups for this site to complete Google Sign-In.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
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

          <div className="space-y-5">
            <div className="rounded-lg bg-surface-container border border-outline-variant p-4 text-[13px] leading-[20px] text-on-surface-variant">
              Sign in with your Google workspace account to create creative briefs, save drafts to
              the cloud, and track production SLAs across devices.
            </div>

            {errorMsg && (
              <div className="rounded-lg bg-error-container/40 border border-error/40 px-3.5 py-2.5 text-[12px] leading-[18px] text-error">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleGoogleSignIn}
              className="w-full bg-inverse-primary hover:bg-primary-container text-on-surface hover:text-on-primary-container font-medium text-[14px] leading-[20px] py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <span className="material-symbols-outlined text-lg animate-spin">
                    progress_activity
                  </span>
                  <span>Connecting to Studio Portal...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.98h5.24c-.23 1.48-1.69 4.34-5.24 4.34-3.15 0-5.73-2.61-5.73-5.83s2.58-5.83 5.73-5.83c1.8 0 3 .77 3.69 1.43l2.51-2.42C16.77 4.26 14.68 3.3 12.18 3.3 7.1 3.3 3 7.4 3 12.5s4.1 9.2 9.18 9.2c5.3 0 8.82-3.72 8.82-8.96 0-.6-.07-1.06-.15-1.64Z"
                    />
                  </svg>
                  <span>Sign In with Google</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </button>
          </div>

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
