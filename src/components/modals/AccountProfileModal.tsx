import {
  Check,
  Gauge,
  Lock,
  LogOut,
  Sparkles,
  Star,
  Trophy,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import type { LanguageId, TypingSkillLevel } from '../../types/game';
import {
  calculateRankRp,
  countClearedLevels,
  getRankTier,
  getRankTierColor,
  TYPING_SKILL_STAGES,
} from '../../utils/formulas';

function StageIcon({ stage, active }: { stage: TypingSkillLevel; active: boolean }) {
  const color = active ? 'var(--accent-primary)' : 'var(--text-muted)';
  if (stage === 'rookie') return <Sparkles className="w-4 h-4 shrink-0" style={{ color }} />;
  if (stage === 'pro') return <Zap className="w-4 h-4 shrink-0" style={{ color }} />;
  return <Gauge className="w-4 h-4 shrink-0" style={{ color }} />;
}

function getCallsignInitials(callsign: string): string {
  const words = callsign.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return callsign.trim().slice(0, 2).toUpperCase() || 'SR';
}

export function AccountProfileModal() {
  const {
    activeModal,
    setActiveModal,
    progress,
    isGuestSession,
    isLeetcodeLocked,
    setTypingSkill,
    openAuthGate,
    logoutAndLock,
  } = useGame();

  if (activeModal !== 'profile') return null;

  const activeSkill: TypingSkillLevel = progress.typingSkill ?? 'intermediate';
  const activeStageMeta =
    TYPING_SKILL_STAGES.find((item) => item.id === activeSkill) ?? TYPING_SKILL_STAGES[1];

  const clearedCount = countClearedLevels(progress);
  const rankTier = getRankTier(progress.bestAccuracy, progress.bestWpm);
  const rankColor = getRankTierColor(rankTier);
  const rankRp = calculateRankRp(
    progress.totalScore,
    progress.bestWpm,
    progress.bestAccuracy,
    clearedCount,
  );

  const langs: LanguageId[] = ['python', 'c', 'cpp', 'java', 'javascript', 'htmlcss'];
  const topicStarsTotal = langs.reduce(
    (sum, lang) => sum + (progress.topicStars?.[lang]?.reduce((a, b) => a + b, 0) ?? 0),
    0,
  );
  const leetStarsTotal = langs.reduce(
    (sum, lang) => sum + (progress.stars[lang]?.reduce((a, b) => a + b, 0) ?? 0),
    0,
  );
  const bankStarsTotal = Object.values(progress.bankStars || {}).reduce((a, b) => a + b, 0);
  const initials = getCallsignInitials(progress.callsign);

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
        className="neu-raised rounded-2xl w-full max-w-xl p-6 sm:p-7 flex flex-col gap-5 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Identity Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-14 h-14 rounded-2xl neu-raised-sm flex items-center justify-center shrink-0 relative font-display text-lg font-bold tracking-tight"
              style={{
                backgroundColor: `color-mix(in srgb, ${rankColor} 14%, var(--glass-surface-sm))`,
                borderColor: `color-mix(in srgb, ${rankColor} 38%, var(--glass-border))`,
                color: rankColor,
              }}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="font-display text-xl font-bold tracking-tight truncate"
              >
                {progress.callsign}
              </h2>
              <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                {isGuestSession ? 'Guest Session' : 'Verified Account'}
                {' · '}
                {activeStageMeta.label} Stage
                {' · '}
                <span className="font-code font-semibold tabular-nums" style={{ color: rankColor }}>
                  Tier {rankTier}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close account profile"
            className="neu-keycap rounded-xl p-2 cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Performance Overview + Track Stars */}
        <div className="neu-inset rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Total Score
              </span>
              <span className="font-code text-lg font-bold tabular-nums">
                {progress.totalScore.toLocaleString()}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Best WPM
              </span>
              <span
                className="font-code text-lg font-bold tabular-nums"
                style={{ color: 'var(--accent-primary)' }}
              >
                {progress.bestWpm.toFixed(1)}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Best Accuracy
              </span>
              <span
                className="font-code text-lg font-bold tabular-nums"
                style={{ color: 'var(--neon-green)' }}
              >
                {progress.bestAccuracy.toFixed(1)}%
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Rank Points
              </span>
              <span
                className="font-code text-lg font-bold tabular-nums"
                style={{ color: rankColor }}
              >
                {rankRp.toLocaleString()} RP
              </span>
            </div>
          </div>

          <div
            className="pt-3.5 border-t grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs"
            style={{ borderColor: 'var(--glass-border-subtle)' }}
          >
            <div className="flex flex-col gap-0.5">
              <span style={{ color: 'var(--text-muted)' }}>Topics Stars</span>
              <span className="font-code font-semibold tabular-nums flex items-center gap-1">
                <Star
                  className="w-3.5 h-3.5 shrink-0"
                  style={{ color: 'var(--amber-warn)', fill: 'var(--amber-warn)' }}
                />
                {topicStarsTotal}/540
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span style={{ color: 'var(--text-muted)' }}>LeetCode</span>
              {isLeetcodeLocked ? (
                <span
                  className="font-semibold flex items-center gap-1"
                  style={{ color: 'var(--amber-warn)' }}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Intermediate+</span>
                </span>
              ) : (
                <span className="font-code font-semibold tabular-nums flex items-center gap-1">
                  <Star
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: 'var(--amber-warn)', fill: 'var(--amber-warn)' }}
                  />
                  {leetStarsTotal}/540
                </span>
              )}
            </div>

            <div className="flex flex-col gap-0.5">
              <span style={{ color: 'var(--text-muted)' }}>Question Bank</span>
              {isLeetcodeLocked ? (
                <span
                  className="font-semibold flex items-center gap-1"
                  style={{ color: 'var(--amber-warn)' }}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Intermediate+</span>
                </span>
              ) : (
                <span className="font-code font-semibold tabular-nums flex items-center gap-1">
                  <Star
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: 'var(--amber-warn)', fill: 'var(--amber-warn)' }}
                  />
                  {bankStarsTotal}/270
                </span>
              )}
            </div>

            <div className="flex flex-col gap-0.5">
              <span style={{ color: 'var(--text-muted)' }}>Best Streak</span>
              <span className="font-code font-semibold tabular-nums">
                {progress.bestStreak}x
              </span>
            </div>
          </div>
        </div>

        {/* Typing Stage & Access Controls */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Typing Stage &amp; Track Access
            </span>
            <button
              type="button"
              onClick={() => setActiveModal('rivals')}
              className="text-xs font-semibold flex items-center gap-1 cursor-pointer hover:underline whitespace-nowrap"
              style={{ color: 'var(--accent-primary)' }}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>View Leaderboard</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {TYPING_SKILL_STAGES.map((stage) => {
              const selected = stage.id === activeSkill;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setTypingSkill(stage.id)}
                  className={`neu-keycap rounded-xl px-3 py-3 text-xs font-semibold flex flex-col items-center justify-center gap-1.5 cursor-pointer min-h-[64px] relative ${
                    selected ? 'active-lang' : ''
                  }`}
                >
                  {selected && (
                    <Check
                      className="w-3.5 h-3.5 absolute top-2 right-2"
                      style={{ color: 'var(--neon-green)' }}
                    />
                  )}
                  <StageIcon stage={stage.id} active={selected} />
                  <span>{stage.label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-xs leading-relaxed px-0.5" style={{ color: 'var(--text-muted)' }}>
            {activeStageMeta.timerRule}
          </p>
        </div>

        {/* Account Actions */}
        <div
          className="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-3"
          style={{ borderColor: 'var(--glass-border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => openAuthGate('signup')}
            className="neu-keycap rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap"
            style={{ color: 'var(--accent-primary)' }}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>Create New Account</span>
          </button>

          <button
            type="button"
            onClick={logoutAndLock}
            className="neu-keycap rounded-xl px-4 py-3 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap"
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
