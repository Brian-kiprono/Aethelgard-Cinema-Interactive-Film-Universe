import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { isFirebaseConfigured } from '@/src/backend/firebase/client';
import { signInWithGoogle } from '@/src/backend/services/authService';
import { useUniverseStore } from '@/src/stores/useUniverseStore';

export function AuthModal() {
  const open = useUniverseStore((s) => s.authModalOpen);
  const setOpen = useUniverseStore((s) => s.setAuthModalOpen);
  const setAuthSession = useUniverseStore((s) => s.setAuthSession);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const session = await signInWithGoogle();
      setAuthSession(session, true);
      setOpen(false);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google sign-in could not be completed. Check popup permissions.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-[#111318] border border-white/12 rounded-xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#D49B4B]">Account Access</p>
            <h2 id="auth-modal-title" className="font-display text-3xl font-semibold mt-1">
              Explorer Sign In
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close sign in dialog"
            className="p-2 rounded-lg text-[#A1A7B3] hover:text-[#F2EFE9] hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#A1A7B3] leading-relaxed">
          Sign in with your verified Google account to synchronize exploration progress, saved worlds, and quality preferences across devices.
        </p>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || !isFirebaseConfigured}
          className="w-full py-3 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold hover:bg-[#E2AD63] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {loading ? 'Connecting to Google...' : 'Continue with Google'}
        </button>

        <div className="border-t border-white/10 pt-4 space-y-2 text-xs text-[#A1A7B3]">
          <div className="flex items-center gap-2 text-[#D8D4CC]">
            <ShieldCheck className="w-4 h-4 text-[#78A87A] shrink-0" />
            <span>
              {isFirebaseConfigured
                ? 'Firebase Authentication is active for this project.'
                : 'Firebase credentials are not configured; Guest local persistence remains active.'}
            </span>
          </div>
          <p>
            You can continue exploring any world as a Guest without signing in; Guest progress stays strictly on your local browser.
          </p>
        </div>
      </div>
    </div>
  );
}
