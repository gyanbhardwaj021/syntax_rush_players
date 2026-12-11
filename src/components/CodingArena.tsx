import React, { useEffect, useRef, useState } from 'react';
import { Award, ChevronDown, CornerDownLeft, RotateCcw, Star } from 'lucide-react';
import { getCampaignsForTrack } from '../data/campaigns';
import { LANGUAGE_LIST } from '../data/languageMeta';
import { useGame } from '../context/GameContext';
import type { DifficultyTier, LanguageId } from '../types/game';

const TIER_OPTIONS: Array<{ tier: DifficultyTier; startIndex: number; color: string }> = [
  { tier: 'Easy', startIndex: 0, color: 'var(--neon-green)' },
  { tier: 'Moderate', startIndex: 10, color: 'var(--amber-warn)' },
  { tier: 'Hard', startIndex: 20, color: 'var(--laser-pink)' },
];

export function CodingArena() {
  const {
    typingState,
    lastCompletion,
    activeModal,
    isLocked,
    selectLanguage,
    selectLevel,
    feedChars,
    handleKeyDown,
    retryLevel,
  } = useGame();

  const desktopTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const [mobileBuffer, setMobileBuffer] = useState('');

  const { track, lang, levelIndex } = typingState;
  const currentLevel = getCampaignsForTrack(track)[lang][levelIndex];
  const tierColor =
    currentLevel.tier === 'Hard'
      ? 'var(--laser-pink)'
      : currentLevel.tier === 'Moderate'
        ? 'var(--amber-warn)'
        : 'var(--neon-green)';

  const handleTierChange = (nextTier: DifficultyTier) => {
    const levels = getCampaignsForTrack(track)[lang];
    const match = levels.find((lvl) => lvl.tier === nextTier);
    if (match) {
      selectLevel(lang, match.index, track);
    }
  };

  const focusInput = () => {
    if (activeModal || isLocked) return;
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    if (isMobile && mobileInputRef.current) {
      mobileInputRef.current.focus();
    } else if (desktopTextareaRef.current) {
      desktopTextareaRef.current.focus();
    }
  };

  useEffect(() => {
    if (!activeModal && !isLocked) {
      focusInput();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typingState.lang, typingState.levelIndex, activeModal, isLocked]);

  const handleDesktopKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (activeModal || isLocked) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Tab' || e.key === 'Enter' || e.key.length === 1) {
      handleKeyDown(e.key, () => e.preventDefault());
    }
  };

  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val.length > 0) {
      feedChars(val);
    }
    setMobileBuffer('');
  };

  const handleMobileKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === 'Tab') {
      handleKeyDown(e.key, () => e.preventDefault());
    }
  };

  const chars = Array.from(typingState.targetCode);

  return (
    <section
      aria-label="Code typing arena"
      onClick={focusInput}
      className="neu-raised rounded-2xl p-4 sm:p-5 relative cursor-text select-none flex-1 flex flex-col"
    >
      {/* Arena Header: Language & Difficulty Dropdowns */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div
          className="flex flex-wrap items-center gap-2.5"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          {/* Language Dropdown */}
          <div className="relative flex items-center">
            <select
              aria-label="Select programming language"
              title="Select programming language"
              value={lang}
              onChange={(e) => selectLanguage(e.target.value as LanguageId)}
              className="neu-keycap appearance-none rounded-xl pl-3.5 pr-9 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer min-h-[38px] min-w-[126px]"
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
              className="neu-keycap appearance-none rounded-xl pl-3.5 pr-9 py-1.5 text-xs sm:text-sm font-semibold cursor-pointer min-h-[38px] min-w-[120px]"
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
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            retryLevel();
          }}
          className="neu-keycap rounded-xl px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      </div>

      {/* Hidden Desktop Textarea */}
      <textarea
        ref={desktopTextareaRef}
        aria-label="Code typing input"
        value=""
        onChange={() => {}}
        onKeyDown={handleDesktopKeyDown}
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="sr-only"
      />

      {/* Concave Code Well */}
      <div className="neu-inset rounded-xl p-4 sm:p-6 min-h-[196px] flex-1 relative overflow-x-auto">
        <pre className="font-code text-base sm:text-lg leading-relaxed whitespace-pre-wrap break-words m-0">
          {chars.map((ch, idx) => {
            if (ch === '\n') {
              return <React.Fragment key={idx}>{'\n'}</React.Fragment>;
            }

            const isTyped = idx < typingState.charIndex;
            const isCurrent = idx === typingState.charIndex && !typingState.completed;
            const isErrorFlash = idx === typingState.errorFlashIndex;
            const isSpace = ch === ' ';

            let color = 'var(--text-muted)';
            if (isTyped) {
              color = 'var(--neon-green)';
            } else if (isCurrent) {
              color = 'var(--text-primary)';
            }

            const spanClass = isCurrent
              ? `char-current ${isErrorFlash ? 'char-error-flash' : ''}`
              : isErrorFlash
                ? 'char-error-flash rounded px-0.5'
                : '';

            return (
              <span
                key={idx}
                className={spanClass}
                style={{
                  color: isErrorFlash ? 'var(--laser-pink)' : color,
                  opacity: isSpace && !isCurrent && !isTyped ? 0.45 : 1,
                }}
              >
                {ch}
              </span>
            );
          })}
        </pre>

        {/* Completion Overlay Banner */}
        {typingState.completed && lastCompletion && (
          <div
            className="mt-4 neu-raised-sm rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
            role="status"
          >
            <div className="flex items-center gap-2.5">
              <Award className="w-5 h-5" style={{ color: 'var(--neon-green)' }} />
              <span className="font-semibold text-sm" style={{ color: 'var(--neon-green)' }}>
                Cleared at {lastCompletion.wpm.toFixed(1)} WPM · {lastCompletion.acc.toFixed(1)}% Acc
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((slot) => (
                  <Star
                    key={slot}
                    className="w-4 h-4"
                    style={{
                      color: slot <= lastCompletion.stars ? 'var(--amber-warn)' : 'var(--text-muted)',
                      fill: slot <= lastCompletion.stars ? 'var(--amber-warn)' : 'transparent',
                    }}
                  />
                ))}
              </div>
              <span className="font-code text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                +{lastCompletion.totalRoundPts} pts (Bonus +{lastCompletion.bonusPts})
              </span>
            </div>
          </div>
        )}

        {/* Timeout Retry Overlay */}
        {typingState.timedOut && (
          <div
            className="absolute inset-0 rounded-xl flex flex-col items-center justify-center gap-3 p-6 text-center backdrop-blur-[2px]"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-base) 88%, transparent)',
            }}
            role="alert"
          >
            <p className="font-display text-lg font-bold" style={{ color: 'var(--laser-pink)' }}>
              Time Expired ({typingState.timeLimitSec}s)
            </p>
            <p className="text-xs sm:text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
              You reached {typingState.charIndex} of {typingState.targetCode.length} characters.
              Press Enter or click Retry to reset cleanly.
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                retryLevel();
              }}
              className="neu-keycap rounded-xl px-5 py-2.5 text-sm font-semibold flex items-center gap-2 cursor-pointer min-h-[44px]"
              style={{ color: 'var(--accent-primary)' }}
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retry Level</span>
              <CornerDownLeft className="w-3.5 h-3.5 opacity-70" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Viewport Input Fallback (< 768px) */}
      <div className="mt-3 md:hidden">
        <input
          ref={mobileInputRef}
          type="text"
          value={mobileBuffer}
          onChange={handleMobileInputChange}
          onKeyDown={handleMobileKeyDown}
          placeholder="Tap here to type on mobile keyboard..."
          aria-label="Mobile code typing input"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="neu-input w-full rounded-xl px-4 py-3 text-sm font-code min-h-[44px]"
        />
      </div>
    </section>
  );
}
