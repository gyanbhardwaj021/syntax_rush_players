import React, { useEffect, useState } from 'react';
import { Lock, UserCheck, UserPlus, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';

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
    enterGuestMode,
  } = useGame();

  const [callsign, setCallsign] = useState('');
  const [secret, setSecret] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (activeModal === 'gate') {
      setError(null);
      setCallsign('');
      setSecret('');
    }
  }, [activeModal, gateTab]);

  if (activeModal !== 'gate') return null;

  const isFirstVisitGate = isLocked && isGuestSession;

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
                  ? 'Create your Coder Name & Password to save progress'
                  : 'Sign in with your Coder Name & Password'}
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
            disabled={submitting}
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
