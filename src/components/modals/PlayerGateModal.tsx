import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Lock, UserCheck, UserPlus, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';

function GoogleGlyph() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

function GitHubGlyph() {
  return (
    <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function PlayerGateModal() {
  const {
    activeModal,
    setActiveModal,
    gateTab,
    setGateTab,
    isGuestSession,
    isLocked,
    loginAccount,
    signUpAccount,
    completeOAuthLogin,
    enterGuestMode,
  } = useGame();

  const [callsign, setCallsign] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'github' | null>(null);

  const popupRef = useRef<Window | null>(null);
  const pollTimerRef = useRef<number | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current !== null) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (activeModal === 'gate') {
      setError(null);
      setCallsign('');
      setSecret('');
      setOauthLoading(null);
    } else {
      stopPolling();
      popupRef.current = null;
    }
  }, [activeModal, gateTab, stopPolling]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (!popupRef.current || event.source !== popupRef.current) return;

      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        stopPolling();
        popupRef.current = null;
        void completeOAuthLogin().then((res) => {
          setOauthLoading(null);
          if (!res.ok) {
            setError(res.error || 'OAuth authentication failed.');
          }
        });
      } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
        stopPolling();
        popupRef.current = null;
        setOauthLoading(null);
        setError(
          typeof event.data.error === 'string' && event.data.error
            ? event.data.error
            : 'OAuth authentication failed.',
        );
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      stopPolling();
    };
  }, [completeOAuthLogin, stopPolling]);

  if (activeModal !== 'gate') return null;

  const isFirstVisitGate = isLocked && isGuestSession;

  const handleOAuthConnect = async (provider: 'google' | 'github') => {
    setError(null);
    setOauthLoading(provider);
    try {
      const response = await fetch(`/api/auth/url?provider=${provider}`, {
        credentials: 'include',
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setOauthLoading(null);
        setError(data.error || `Unable to start ${provider === 'google' ? 'Google' : 'GitHub'} sign-in.`);
        return;
      }

      const popup = window.open(data.url, 'oauth_popup', 'width=600,height=700');
      if (!popup) {
        setOauthLoading(null);
        setError('Popups are blocked. Please allow popups for this site to continue.');
        return;
      }

      popupRef.current = popup;
      stopPolling();
      pollTimerRef.current = window.setInterval(async () => {
        if (!popup.closed) return;
        stopPolling();
        popupRef.current = null;
        const res = await completeOAuthLogin();
        setOauthLoading(null);
        if (!res.ok && res.error && res.error !== 'OAuth sign-in was not completed.') {
          setError(res.error);
        }
      }, 500);
    } catch (err) {
      setOauthLoading(null);
      setError(err instanceof Error ? err.message : 'OAuth connection error.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res =
        gateTab === 'login'
          ? await loginAccount(callsign, secret)
          : await signUpAccount(callsign, secret);
      if (!res.ok) {
        setError(res.error || 'Authentication failed.');
      } else {
        setCallsign('');
        setSecret('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 72%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-modal-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-md p-6 flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {isFirstVisitGate ? (
              <div className="w-11 h-11 rounded-xl neu-raised-sm bg-[#111827] flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_hv0rpuhv0rpuhv0r_4d7c347a.png"
                  alt="SYNTAX RUSH logo"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl neu-raised-sm flex items-center justify-center shrink-0">
                {gateTab === 'signup' ? (
                  <UserPlus className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                ) : (
                  <Lock className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                )}
              </div>
            )}
            <div>
              <h2 id="gate-modal-title" className="font-display text-lg font-bold">
                {isFirstVisitGate
                  ? 'Welcome to SYNTAX RUSH'
                  : gateTab === 'signup'
                    ? 'Create New Account'
                    : 'Log In to SYNTAX RUSH'}
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {gateTab === 'signup'
                  ? 'Sign up to save progress to Supabase & unlock stages'
                  : 'Sign in with OAuth or your Coder Name'}
              </p>
            </div>
          </div>

          {!isLocked && (
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close authentication dialog"
              className="neu-keycap rounded-xl p-2 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* OAuth Social Sign-In Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={Boolean(oauthLoading) || submitting}
            onClick={() => void handleOAuthConnect('google')}
            className="neu-keycap rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap"
          >
            <GoogleGlyph />
            <span>{oauthLoading === 'google' ? 'Connecting...' : 'Continue with Google'}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(oauthLoading) || submitting}
            onClick={() => void handleOAuthConnect('github')}
            className="neu-keycap rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap"
          >
            <GitHubGlyph />
            <span>{oauthLoading === 'github' ? 'Connecting...' : 'Continue with GitHub'}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <span className="flex-1 h-px" style={{ backgroundColor: 'var(--glass-border-subtle)' }} />
          <span>or use Coder Name</span>
          <span className="flex-1 h-px" style={{ backgroundColor: 'var(--glass-border-subtle)' }} />
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setGateTab('login');
              setError(null);
            }}
            className={`neu-keycap rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer min-h-[42px] ${
              gateTab === 'login' ? 'active-lang' : ''
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGateTab('signup');
              setError(null);
            }}
            className={`neu-keycap rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer min-h-[42px] ${
              gateTab === 'signup' ? 'active-lang' : ''
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1.5 text-xs font-semibold">
            <span style={{ color: 'var(--text-muted)' }}>Coder Name</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={24}
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              placeholder="Enter your Coder Name"
              className="neu-input rounded-xl px-4 py-2.5 text-sm min-h-[42px]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold">
            <span style={{ color: 'var(--text-muted)' }}>Password / PIN (min 4 chars)</span>
            <input
              type="password"
              required
              minLength={4}
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              placeholder="••••"
              className="neu-input rounded-xl px-4 py-2.5 text-sm min-h-[42px]"
            />
          </label>

          {error && (
            <p className="text-xs font-semibold" style={{ color: 'var(--laser-pink)' }} role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || Boolean(oauthLoading)}
            className="neu-keycap rounded-xl py-2.5 text-sm font-bold cursor-pointer min-h-[44px]"
            style={{ color: 'var(--accent-primary)' }}
          >
            {submitting
              ? 'Verifying...'
              : gateTab === 'login'
                ? 'Log In & Continue'
                : 'Sign Up & Continue'}
          </button>
        </form>

        <div className="pt-1 flex items-center justify-between gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Just practicing?
          </span>
          <button
            type="button"
            onClick={enterGuestMode}
            className="neu-keycap rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer min-h-[40px]"
          >
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
}
