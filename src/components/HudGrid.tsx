import { useGame } from '../context/GameContext';
import {
  calculateRankRp,
  countClearedLevels,
  getRankTier,
  getRankTierColor,
  getStreakMultiplier,
} from '../utils/formulas';

export function HudGrid() {
  const { progress, typingState, sessionPoints, liveWpm, liveAccuracy } = useGame();
  const multiplier = getStreakMultiplier(typingState.streak);
  const clearedCount = countClearedLevels(progress);
  const currentRp = calculateRankRp(
    progress.totalScore + sessionPoints,
    progress.bestWpm,
    progress.bestAccuracy,
    clearedCount,
  );
  const currentTier = getRankTier(progress.bestAccuracy, progress.bestWpm);

  const cards = [
    {
      label: 'Speed',
      value: `${liveWpm.toFixed(1)}`,
      sub: 'WPM',
      color: 'var(--cyber-cyan)',
    },
    {
      label: 'Accuracy',
      value: `${liveAccuracy.toFixed(1)}%`,
      sub: `${typingState.errors} typo${typingState.errors === 1 ? '' : 's'}`,
      color: liveAccuracy >= 92 ? 'var(--neon-green)' : 'var(--laser-pink)',
    },
    {
      label: 'Streak',
      value: `${typingState.streak}`,
      sub: `${multiplier}x Multiplier`,
      color: multiplier >= 3 ? 'var(--amber-warn)' : 'var(--accent-primary)',
    },
    {
      label: 'Index',
      value: `${typingState.charIndex}/${typingState.targetCode.length}`,
      sub: 'Characters',
      color: 'var(--text-primary)',
    },
    {
      label: 'Score',
      value: `${(progress.totalScore + sessionPoints).toLocaleString()}`,
      sub: `+${sessionPoints} round`,
      color: 'var(--neon-green)',
    },
  ];

  return (
    <section
      aria-label="Live telemetry"
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 sm:gap-4 h-full"
    >
      {cards.map((card) => {
        const isWideScore = card.label === 'Score';
        return (
          <div
            key={card.label}
            className={`neu-raised rounded-2xl px-4 py-3.5 flex flex-col justify-between gap-1.5 ${
              isWideScore ? 'col-span-2 sm:col-span-2 lg:col-span-2' : ''
            }`}
          >
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {card.label}
            </span>

            {isWideScore ? (
              <div className="flex items-end justify-between gap-3">
                <div
                  className="font-code text-2xl sm:text-3xl font-bold tabular-nums leading-tight"
                  style={{ color: card.color }}
                >
                  {card.value}
                </div>
                <div className="text-right font-code tabular-nums shrink-0">
                  <div className="text-xs font-bold" style={{ color: getRankTierColor(currentTier) }}>
                    Tier {currentTier}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {currentRp.toLocaleString()} RP
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="font-code text-xl sm:text-2xl font-bold tabular-nums leading-tight"
                style={{ color: card.color }}
              >
                {card.value}
              </div>
            )}

            <span
              className="font-code text-[13px] font-bold tabular-nums whitespace-nowrap"
              style={{ color: card.label === 'Accuracy' ? '#648b7a' : 'var(--text-muted)' }}
            >
              {card.sub}
            </span>
          </div>
        );
      })}
    </section>
  );
}
