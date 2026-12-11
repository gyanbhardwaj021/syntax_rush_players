import { useEffect, useState } from 'react';
import { RefreshCw, Trophy, Users, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import {
  calculateRankRp,
  countClearedLevels,
  getRankTier,
  getRankTierColor,
  RANK_TIER_GUIDE,
} from '../../utils/formulas';

export function RankRivalsModal() {
  const {
    activeModal,
    setActiveModal,
    progress,
    leaderboard,
    leaderboardLoading,
    refreshLeaderboard,
  } = useGame();

  const [selectedRivalKey, setSelectedRivalKey] = useState<string | null>(null);

  const clearedCount = countClearedLevels(progress);
  const myRp = calculateRankRp(
    progress.totalScore,
    progress.bestWpm,
    progress.bestAccuracy,
    clearedCount,
  );
  const myTier = getRankTier(progress.bestAccuracy, progress.bestWpm);

  useEffect(() => {
    if (leaderboard.length > 0 && selectedRivalKey === null) {
      const firstOther = leaderboard.find(
        (entry) => entry.callsign.toLowerCase() !== progress.callsign.toLowerCase(),
      );
      setSelectedRivalKey((firstOther || leaderboard[0]).usernameKey);
    }
  }, [leaderboard, progress.callsign, selectedRivalKey]);

  if (activeModal !== 'rivals') return null;

  const rival = leaderboard.find((e) => e.usernameKey === selectedRivalKey) || leaderboard[0] || null;

  const compareMetrics = rival
    ? [
        {
          label: 'Rank RP',
          me: myRp,
          them: rival.rankRp,
          format: (n: number) => n.toLocaleString(),
        },
        {
          label: 'Best WPM',
          me: progress.bestWpm,
          them: rival.bestWpm,
          format: (n: number) => `${n.toFixed(1)}`,
        },
        {
          label: 'Accuracy',
          me: progress.bestAccuracy,
          them: rival.bestAccuracy,
          format: (n: number) => `${n.toFixed(1)}%`,
        },
        {
          label: 'Cleared Levels',
          me: clearedCount,
          them: rival.clearedCount,
          format: (n: number) => `${n}/360`,
        },
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 72%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rank-rivals-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-4xl max-h-[90vh] p-5 sm:p-6 flex flex-col gap-5 overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5" style={{ color: 'var(--amber-warn)' }} />
            <h2 id="rank-rivals-title" className="font-display text-lg font-bold">
              Rank & Real-Player Rivals
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refreshLeaderboard(true)}
              disabled={leaderboardLoading}
              className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${leaderboardLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close rank and rivals"
              className="neu-keycap rounded-xl p-2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Player Rank Summary */}
        <div className="neu-inset rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-5 gap-4 items-center">
          <div className="flex items-center gap-3">
            <div
              className="neu-raised-sm w-12 h-12 rounded-xl flex items-center justify-center font-display text-xl font-bold shrink-0"
              style={{ color: getRankTierColor(myTier) }}
            >
              {myTier}
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {RANK_TIER_GUIDE.find((t) => t.tier === myTier)?.label ?? 'Rookie'} Tier
              </p>
              <p className="font-bold text-sm truncate max-w-[120px]">{progress.callsign}</p>
            </div>
          </div>

          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Rank RP
            </p>
            <p className="font-code text-base font-bold tabular-nums" style={{ color: 'var(--accent-primary)' }}>
              {myRp.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Best WPM
            </p>
            <p className="font-code text-base font-bold tabular-nums" style={{ color: 'var(--cyber-cyan)' }}>
              {progress.bestWpm.toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Best Accuracy
            </p>
            <p className="font-code text-base font-bold tabular-nums" style={{ color: 'var(--neon-green)' }}>
              {progress.bestAccuracy.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Cleared
            </p>
            <p className="font-code text-base font-bold tabular-nums">
              {clearedCount}/360
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Real-Player Leaderboard & Head-to-Head Bars */}
          <div className="neu-inset rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--cyber-cyan)' }} />
                <h3 className="font-display text-sm font-bold">Real Players (Zero Bots)</h3>
              </div>
              <span className="text-xs font-code tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {leaderboard.length} player(s)
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-xs py-4" style={{ color: 'var(--text-muted)' }}>
                No saved player profiles yet. Sign Up in the Access Gate or connect Supabase Cloud
                to compare against real players.
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-2 max-h-44 overflow-y-auto pr-1">
                  {leaderboard.map((entry, idx) => {
                    const isSelected = rival?.usernameKey === entry.usernameKey;
                    const entryTier = getRankTier(entry.bestAccuracy, entry.bestWpm);
                    return (
                      <button
                        key={entry.usernameKey}
                        type="button"
                        onClick={() => setSelectedRivalKey(entry.usernameKey)}
                        className={`neu-keycap rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs cursor-pointer ${
                          isSelected ? 'active-lang' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-code font-bold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                            #{idx + 1}
                          </span>
                          <span
                            className="font-display font-bold w-6 text-center shrink-0"
                            style={{ color: getRankTierColor(entryTier) }}
                          >
                            {entryTier}
                          </span>
                          <span className="font-semibold truncate">{entry.callsign}</span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            · {entry.source === 'cloud' ? 'Cloud' : 'Local'}
                          </span>
                        </div>
                        <span className="font-code font-bold tabular-nums shrink-0" style={{ color: 'var(--accent-primary)' }}>
                          {entry.rankRp.toLocaleString()} RP
                        </span>
                      </button>
                    );
                  })}
                </div>

                {rival && (
                  <div className="pt-2 space-y-2.5">
                    <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                      Head-to-Head vs {rival.callsign}
                    </p>
                    {compareMetrics.map((m) => {
                      const maxVal = Math.max(1, m.me, m.them);
                      const myPct = Math.round((m.me / maxVal) * 100);
                      const theirPct = Math.round((m.them / maxVal) * 100);
                      return (
                        <div key={m.label} className="space-y-1">
                          <div className="flex justify-between text-xs font-code tabular-nums">
                            <span>{m.label}</span>
                            <span>
                              <strong style={{ color: 'var(--neon-green)' }}>{m.format(m.me)}</strong>
                              {' vs '}
                              <strong style={{ color: 'var(--laser-pink)' }}>{m.format(m.them)}</strong>
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="neu-raised-sm h-2 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${myPct}%`, backgroundColor: 'var(--neon-green)' }}
                              />
                            </div>
                            <div className="neu-raised-sm h-2 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${theirPct}%`, backgroundColor: 'var(--laser-pink)' }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Recent Run Log */}
          <div className="neu-inset rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">Recent Run Log</h3>
              <span className="text-xs font-code tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {progress.runHistory.length}/25 runs
              </span>
            </div>

            {progress.runHistory.length === 0 ? (
              <p className="text-xs py-4" style={{ color: 'var(--text-muted)' }}>
                Complete your first snippet to record live WPM, Accuracy, Streak, and mistyped key
                telemetry.
              </p>
            ) : (
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
                {progress.runHistory.map((run, idx) => (
                  <div
                    key={`${run.at}-${run.title}-${idx}`}
                    className="neu-raised-sm rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug break-words">{run.title}</p>
                      <p className="font-code text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {run.mode} · {run.at} · Streak {run.streak}
                      </p>
                    </div>
                    <div className="text-right font-code tabular-nums shrink-0">
                      <p className="font-bold" style={{ color: 'var(--cyber-cyan)' }}>
                        {run.wpm.toFixed(1)} WPM
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--neon-green)' }}>
                        {run.acc.toFixed(1)}% · +{run.pts}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 7-Tier Rank Scale Legend */}
        <div className="neu-inset rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-code">
          <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
            Rank Scale:
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {RANK_TIER_GUIDE.map((item) => (
              <span key={item.tier} className="whitespace-nowrap">
                <strong style={{ color: getRankTierColor(item.tier) }}>{item.tier}</strong>{' '}
                <span style={{ color: 'var(--text-muted)' }}>
                  {item.minWpm > 0 ? `${item.minAcc}% / ${item.minWpm}+ WPM` : 'Starter'}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
