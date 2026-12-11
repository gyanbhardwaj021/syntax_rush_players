import {
  Award,
  Flame,
  Gauge,
  LogOut,
  ShieldCheck,
  Sparkles,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import type { TypingSkillLevel } from '../../types/game';
import { countClearedLevels, TYPING_SKILL_STAGES } from '../../utils/formulas';

function StageIcon({ stage, active }: { stage: TypingSkillLevel; active: boolean }) {
  const color = active ? 'var(--accent-primary)' : 'var(--text-muted)';
  if (stage === 'rookie') return <Sparkles className="w-4 h-4 shrink-0" style={{ color }} />;
  if (stage === 'pro') return <Zap className="w-4 h-4 shrink-0" style={{ color }} />;
  return <Gauge className="w-4 h-4 shrink-0" style={{ color }} />;
}

export function AccountProfileModal() {
  const {
    activeModal,
    setActiveModal,
    progress,
    isGuestSession,
    setTypingSkill,
    openAuthGate,
    logoutAndLock,
  } = useGame();

  if (activeModal !== 'profile') return null;

  const activeSkill: TypingSkillLevel = progress.typingSkill ?? 'intermediate';
  const activeStageMeta =
    TYPING_SKILL_STAGES.find((item) => item.id === activeSkill) ?? TYPING_SKILL_STAGES[1];
  const clearedCount = countClearedLevels(progress);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 74%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={() => setActiveModal(null)}
    >
      <div
        className="neu-raised rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl neu-raised-sm flex items-center justify-center shrink-0">
              <ShieldCheck
                className="w-6 h-6"
                style={{ color: isGuestSession ? 'var(--amber-warn)' : 'var(--neon-green)' }}
              />
            </div>
            <div className="min-w-0">
              <h2 id="profile-modal-title" className="font-display text-lg font-bold truncate">
                {progress.callsign}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {isGuestSession ? 'Guest Session' : 'Verified Coder Account'} · {activeStageMeta.label} Stage
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close account profile"
            className="neu-keycap rounded-xl p-2 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account Snapshot Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="neu-inset rounded-xl p-3 flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Total Score
            </span>
            <span className="font-code text-base font-bold tabular-nums flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--amber-warn)' }} />
              {progress.totalScore.toLocaleString()}
            </span>
          </div>

          <div className="neu-inset rounded-xl p-3 flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Best WPM
            </span>
            <span className="font-code text-base font-bold tabular-nums">
              {progress.bestWpm.toFixed(1)}
            </span>
          </div>

          <div className="neu-inset rounded-xl p-3 flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Cleared
            </span>
            <span className="font-code text-base font-bold tabular-nums flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--neon-green)' }} />
              {clearedCount}
            </span>
          </div>
        </div>

        {/* Typing Skill Stage Switcher */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Typing Stage & Timer Rule
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {TYPING_SKILL_STAGES.map((stage) => {
              const selected = stage.id === activeSkill;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setTypingSkill(stage.id)}
                  className={`neu-keycap rounded-xl px-3 py-2.5 text-xs font-semibold flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[56px] ${
                    selected ? 'active-lang' : ''
                  }`}
                >
                  <StageIcon stage={stage.id} active={selected} />
                  <span>{stage.label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs px-1" style={{ color: 'var(--text-muted)' }}>
            {activeStageMeta.timerRule}
          </p>
        </div>

        {/* Primary Account Actions: Create New Account & Logout */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => openAuthGate('signup')}
            className="neu-keycap rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            style={{ color: 'var(--accent-primary)' }}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Create New Account</span>
          </button>

          <button
            type="button"
            onClick={logoutAndLock}
            className="neu-keycap rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            style={{ color: 'var(--laser-pink)' }}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
