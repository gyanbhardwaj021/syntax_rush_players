import React, { useEffect, useRef, useState } from 'react';
import { Award, CornerDownLeft, Keyboard, RotateCcw, Star } from 'lucide-react';
import { useGame } from '../context/GameContext';

export function CodingArena() {
  const {
    typingState,
    lastCompletion,
    activeModal,
    isLocked,
    feedChars,
    handleKeyDown,
    retryLevel,
  } = useGame();

  const desktopTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const [mobileBuffer, setMobileBuffer] = useState('');
  const [isFocused, setIsFocused] = useState(false);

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
      {/* Arena Header */}
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          <Keyboard className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          <span>
            {isFocused
              ? 'Keyboard locked in · Auto-advances to next line · Tab inserts 2 spaces'
              : 'Click arena and start typing to trigger countdown'}
          </span>
        </div>
        <span
          className="font-code text-xs tabular-nums whitespace-nowrap"
          style={{ color: 'var(--text-muted)' }}
        >
          {typingState.errors === 0 ? 'Flawless' : `${typingState.errors} mistake(s)`}
        </span>
      </div>

      {/* Hidden Desktop Textarea */}
      <textarea
        ref={desktopTextareaRef}
        aria-label="Code typing input"
        value=""
        onChange={() => {}}
        onKeyDown={handleDesktopKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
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
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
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
