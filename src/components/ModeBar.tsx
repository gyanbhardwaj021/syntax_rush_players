import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, Star } from 'lucide-react';
import { CAMPAIGNS } from '../data/campaigns';
import { LANGUAGE_LIST } from '../data/languageMeta';
import { useGame } from '../context/GameContext';
import type { DifficultyTier, LanguageId } from '../types/game';

const TIER_OPTIONS: Array<{ tier: DifficultyTier; startIndex: number; color: string }> = [
  { tier: 'Easy', startIndex: 0, color: 'var(--neon-green)' },
  { tier: 'Moderate', startIndex: 10, color: 'var(--amber-warn)' },
  { tier: 'Hard', startIndex: 20, color: 'var(--laser-pink)' },
];

export function ModeBar() {
  const { progress, typingState, selectLanguage, selectLevel, retryLevel, openNotes } = useGame();
  const { lang, levelIndex } = typingState;

  const currentLevel = CAMPAIGNS[lang][levelIndex];
  const levelStars = progress.stars[lang]?.[levelIndex] ?? 0;
  const tierLevels = CAMPAIGNS[lang].filter((lvl) => lvl.tier === currentLevel.tier);

  const tierColor =
    currentLevel.tier === 'Hard'
      ? 'var(--laser-pink)'
      : currentLevel.tier === 'Moderate'
        ? 'var(--amber-warn)'
        : 'var(--neon-green)';

  const handleTierChange = (nextTier: DifficultyTier) => {
    const match = TIER_OPTIONS.find((item) => item.tier === nextTier);
    if (match) {
      selectLevel(lang, match.startIndex);
    }
  };

  return (
    <section
      aria-label="Language and level controls"
      className="neu-raised rounded-2xl px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-3"
    >
      {/* Language + Difficulty + Topic + Timer/Stars Cluster */}
      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
        {/* Language Dropdown */}
        <div className="relative flex items-center">
          <select
            aria-label="Select programming language"
            title="Select programming language"
            value={lang}
            onChange={(e) => selectLanguage(e.target.value as LanguageId)}
            className="neu-keycap appearance-none rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm font-semibold cursor-pointer min-h-[40px] min-w-[126px]"
            style={{ color: 'var(--accent-primary)' }}
          >
            {LANGUAGE_LIST.map((opt) => (
              <option
                key={opt.id}
                value={opt.id}
                style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
              >
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 pointer-events-none absolute right-3"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
        </div>

        {/* Difficulty Dropdown (Easy / Moderate / Hard) */}
        <div className="relative flex items-center">
          <select
            aria-label="Select difficulty tier"
            title="Select difficulty tier (Easy, Moderate, Hard)"
            value={currentLevel.tier}
            onChange={(e) => handleTierChange(e.target.value as DifficultyTier)}
            className="neu-keycap appearance-none rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm font-semibold cursor-pointer min-h-[40px] min-w-[122px]"
            style={{ color: tierColor }}
          >
            {TIER_OPTIONS.map((opt) => (
              <option
                key={opt.tier}
                value={opt.tier}
                style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
              >
                {opt.tier}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 pointer-events-none absolute right-3"
            style={{ color: tierColor }}
            aria-hidden="true"
          />
        </div>

        {/* Topic / Level Dropdown + Timer */}
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <div className="relative flex items-center">
            <select
              aria-label="Jump directly to any topic"
              title="Jump directly to any topic"
              value={levelIndex}
              onChange={(e) => selectLevel(lang, Number(e.target.value))}
              className="neu-keycap appearance-none rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm font-semibold cursor-pointer max-w-[235px] sm:max-w-[260px] min-h-[40px] truncate"
            >
              {tierLevels.map((lvl) => (
                <option
                  key={lvl.index}
                  value={lvl.index}
                  style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
                >
                  {lvl.title}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-4 h-4 pointer-events-none absolute right-3"
              style={{ color: 'var(--text-muted)' }}
              aria-hidden="true"
            />
          </div>

          <span
            className="font-code tabular-nums whitespace-nowrap"
            style={{ color: 'var(--text-muted)' }}
          >
            {currentLevel.timeLimitSec}s
          </span>
        </div>

        {/* Earned Stars */}
        <div
          className="grid grid-cols-3 items-center justify-items-center gap-2.5 px-2 min-w-[82px] shrink-0"
          aria-label={`Earned ${levelStars} of 3 stars`}
          title={`Best rating: ${levelStars}/3 stars`}
        >
          {[1, 2, 3].map((slot) => (
            <Star
              key={slot}
              className="w-4 h-4 shrink-0"
              style={{
                color: slot <= levelStars ? 'var(--amber-warn)' : 'var(--text-muted)',
                fill: slot <= levelStars ? 'var(--amber-warn)' : 'transparent',
                opacity: slot <= levelStars ? 1 : 0.4,
              }}
            />
          ))}
        </div>
      </div>

      {/* Prev / Next / Retry / Notes */}
      <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={levelIndex <= 0}
            onClick={() => selectLevel(lang, levelIndex - 1)}
            aria-label="Previous level"
            className="neu-keycap rounded-xl p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-code text-xs font-semibold tabular-nums whitespace-nowrap px-1">
            {String(levelIndex + 1).padStart(2, '0')}/30
          </span>

          <button
            type="button"
            disabled={levelIndex >= 29}
            onClick={() => selectLevel(lang, levelIndex + 1)}
            aria-label="Next level"
            title="Next level"
            className="neu-keycap rounded-xl p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={retryLevel}
            className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>

          <button
            type="button"
            onClick={() => openNotes(lang)}
            aria-label="Open language and topic short notes"
            title="Open language & topic short notes"
            className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            style={{ color: 'var(--cyber-cyan)' }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Notes</span>
          </button>
      </div>
    </section>
  );
}
