import { Clock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { isTimerEnabledForTrack } from '../utils/formulas';

export function CountdownBar() {
  const { progress, typingState } = useGame();
  const { track, startTimeMs, timeLimitSec, timeRemainingSec, timedOut, completed } = typingState;

  if (!isTimerEnabledForTrack(progress.typingSkill, track)) {
    return null;
  }

  const pct = Math.max(0, Math.min(100, (timeRemainingSec / timeLimitSec) * 100));

  let barColor = 'var(--accent-primary)';
  let statusText = 'Ready · First keystroke starts clock';

  if (completed) {
    barColor = 'var(--neon-green)';
    statusText = 'Snippet Cleared';
  } else if (timedOut) {
    barColor = 'var(--laser-pink)';
    statusText = 'Time Expired';
  } else if (startTimeMs !== null) {
    if (pct <= 25) {
      barColor = 'var(--laser-pink)';
      statusText = 'Final Seconds';
    } else if (pct <= 50) {
      barColor = 'var(--amber-warn)';
      statusText = 'Keep Moving';
    } else {
      barColor = 'var(--neon-green)';
      statusText = 'Clock Running';
    }
  }

  return (
    <section aria-label="Round countdown timer" className="neu-raised rounded-2xl px-4 py-3 sm:px-5">
      <div className="flex items-center justify-between gap-4 mb-2">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Clock className="w-4 h-4 shrink-0" style={{ color: barColor }} />
          <span>{statusText}</span>
        </div>
        <span
          className="font-code text-sm font-bold tabular-nums"
          style={{ color: barColor }}
        >
          {timeRemainingSec.toFixed(1)}s / {timeLimitSec}s
        </span>
      </div>

      <div
        className="neu-inset h-3 w-full rounded-full overflow-hidden p-0.5"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full transition-[width,background-color] duration-75"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
          }}
        />
      </div>
    </section>
  );
}
