import React, { useState } from 'react';
import { Lock, LogOut, ShieldCheck, UserCheck, UserPlus, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';

export function PlayerGateModal() {
  const {
    activeModal,
    setActiveModal,
    progress,
    isGuestSession,
    isLocked,
    loginAccount,
    signUpAccount,
    enterGuestMode,
    logoutAndLock,
  } = useGame();

  const isFirstVisitGate = isLocked && isGuestSession;
  const [mode, setMode] = useState<'login' | 'signup'>(isFirstVisitGate ? 'signup' : 'login');
  const [callsign, setCallsign] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (activeModal !== 'gate') return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res =
        mode === 'login'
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
      <div className="neu-raised rounded-2xl w-full max-w-md p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isFirstVisitGate ? (
              <div className="w-9 h-9 rounded-xl neu-raised-sm bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src="/assets/aistudio/Gemini_Generated_Image_b9d4g3b9d4g3b9d4_4f24ad96.png"
                  alt="SYNTAX RUSH logo"
                  className="w-full h-full object-contain rounded-[8px]"
                />
              </div>
            ) : isLocked ? (
              <Lock className="w-5 h-5" style={{ color: 'var(--laser-pink)' }} />
            ) : (
              <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            )}
            <div>
              <h2 id="gate-modal-title" className="font-display text-lg font-bold">
                {isFirstVisitGate
                  ? 'Welcome to SYNTAX RUSH'
                  : isLocked
                    ? 'Session Locked — Access Gate'
                    : 'Player Access Gate'}
              </h2>
              {isFirstVisitGate && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Create your coder profile or log in to start practicing
                </p>
              )}
            </div>
          </div>

          {!isLocked && (
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close access gate"
              className="neu-keycap rounded-xl p-2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Active Account Banner */}
        {!isLocked && (
          <div className="neu-inset rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Active Session
              </p>
              <p className="text-sm font-bold truncate">
                {progress.callsign}{' '}
                <span className="font-normal text-xs" style={{ color: 'var(--text-muted)' }}>
                  ({isGuestSession ? 'In-Memory Guest' : 'Protected Profile'})
                </span>
              </p>
            </div>
            {!isGuestSession && (
              <button
                type="button"
                onClick={logoutAndLock}
                className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                style={{ color: 'var(--laser-pink)' }}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout & Lock</span>
              </button>
            )}
          </div>
        )}

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`neu-keycap rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'login' ? 'active-lang' : ''
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Log In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`neu-keycap rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'signup' ? 'active-lang' : ''
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>Sign Up</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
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
            disabled={submitting}
            className="neu-keycap rounded-xl py-2.5 text-sm font-bold cursor-pointer min-h-[44px]"
            style={{ color: 'var(--accent-primary)' }}
          >
            {submitting
              ? 'Verifying...'
              : mode === 'login'
                ? 'Unlock & Load Profile'
                : 'Create Protected Profile'}
          </button>
        </form>

        <div className="pt-1 flex items-center justify-between gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Just practicing?
          </span>
          <button
            type="button"
            onClick={enterGuestMode}
            className="neu-keycap rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            Temporary Guest Mode
          </button>
        </div>
      </div>
    </div>
  );
}
