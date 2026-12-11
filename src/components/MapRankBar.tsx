import { Map as MapIcon, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { countClearedLevels, getRankTier, getRankTierColor } from '../utils/formulas';

export function MapRankBar() {
  const { progress, setActiveModal } = useGame();
  const clearedCount = countClearedLevels(progress);
  const currentTier = getRankTier(progress.bestAccuracy, progress.bestWpm);
  const tierColor = getRankTierColor(currentTier);

  return (
    <div
      aria-label="Campaign map and leaderboard shortcuts"
      className="grid grid-cols-2 gap-3 sm:gap-4"
    >
      <button
        type="button"
        onClick={() => setActiveModal('map')}
        className="neu-raised neu-keycap rounded-2xl px-4 py-3 flex items-center justify-between gap-2.5 cursor-pointer min-h-[68px] text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <MapIcon className="w-4 h-4 shrink-0" style={{ color: 'var(--cyber-cyan)' }} />
          <div className="min-w-0">
            <span className="font-display text-sm font-bold block leading-tight whitespace-nowrap">
              Map
            </span>
            <span
              className="font-code text-xs tabular-nums block mt-0.5 whitespace-nowrap"
              style={{ color: 'var(--text-muted)' }}
            >
              {clearedCount}/360
            </span>
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setActiveModal('rivals')}
        className="neu-raised neu-keycap rounded-2xl px-4 py-3 flex items-center justify-between gap-2.5 cursor-pointer min-h-[68px] text-left"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Trophy className="w-4 h-4 shrink-0" style={{ color: 'var(--amber-warn)' }} />
          <div className="min-w-0">
            <span className="font-display text-sm font-bold block leading-tight whitespace-nowrap">
              Rank
            </span>
            <span
              className="font-code text-xs font-semibold tabular-nums block mt-0.5 whitespace-nowrap"
              style={{ color: tierColor }}
            >
              Tier {currentTier}
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}
