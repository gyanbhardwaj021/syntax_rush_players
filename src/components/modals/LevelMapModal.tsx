import { useEffect, useState } from 'react';
import { BookOpen, Lock, RotateCcw, Star, X } from 'lucide-react';
import { getCampaignsForTrack } from '../../data/campaigns';
import { LANGUAGE_LIST, LANGUAGE_META_MAP } from '../../data/languageMeta';
import { useGame } from '../../context/GameContext';
import type { DifficultyTier, LanguageId, PracticeTrack } from '../../types/game';

const TIER_SECTIONS: Array<{
  tier: DifficultyTier;
  rangeLabel: string;
  timeLabel: string;
  accent: string;
  start: number;
  end: number;
}> = [
  {
    tier: 'Easy',
    rangeLabel: '01–10',
    timeLabel: '45s',
    accent: 'var(--neon-green)',
    start: 0,
    end: 10,
  },
  {
    tier: 'Moderate',
    rangeLabel: '11–20',
    timeLabel: '40s',
    accent: 'var(--amber-warn)',
    start: 10,
    end: 20,
  },
  {
    tier: 'Hard',
    rangeLabel: '21–30',
    timeLabel: '35s',
    accent: 'var(--laser-pink)',
    start: 20,
    end: 30,
  },
];

export function LevelMapModal() {
  const {
    activeModal,
    setActiveModal,
    progress,
    typingState,
    isLeetcodeLocked,
    selectLevel,
    resetProgress,
    openNotes,
  } = useGame();
  const [viewLang, setViewLang] = useState<LanguageId>(typingState.lang);
  const [viewTrack, setViewTrack] = useState<PracticeTrack>(
    isLeetcodeLocked || typingState.track === 'bank' ? 'topics' : typingState.track,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (activeModal === 'map') {
      setViewLang(typingState.lang);
      setViewTrack(
        isLeetcodeLocked || typingState.track === 'bank' ? 'topics' : typingState.track,
      );
      setConfirmReset(false);
    }
  }, [activeModal, isLeetcodeLocked, typingState.lang, typingState.track]);

  if (activeModal !== 'map') return null;

  const levels = getCampaignsForTrack(viewTrack)[viewLang];
  const viewMeta = LANGUAGE_META_MAP[viewLang];
  const starsArr =
    viewTrack === 'topics'
      ? (progress.topicStars?.[viewLang] ?? Array(30).fill(0))
      : (progress.stars[viewLang] ?? Array(30).fill(0));
  const langEarnedStars = starsArr.reduce((sum, s) => sum + s, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 74%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-map-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-5xl max-h-[90vh] p-4 sm:p-6 flex flex-col gap-4 overflow-hidden">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h2 id="level-map-title" className="font-display text-lg sm:text-xl font-bold tracking-tight">
                Campaign Level Map
              </h2>
              <span
                className="font-code text-xs font-bold tabular-nums"
                style={{ color: 'var(--amber-warn)' }}
              >
                ★ {langEarnedStars}/90
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {viewMeta.label} · {viewTrack === 'leetcode' ? 'LeetCode Problems' : 'Syntax Topics'} · Direct Jump Unlocked
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Select track">
              <button
                type="button"
                role="tab"
                aria-selected={!isLeetcodeLocked && viewTrack === 'leetcode'}
                onClick={() => {
                  if (isLeetcodeLocked) {
                    setActiveModal('profile');
                  } else {
                    setViewTrack('leetcode');
                  }
                }}
                title={
                  isLeetcodeLocked
                    ? 'LeetCode unlocks at Intermediate stage — click to switch stage'
                    : 'View LeetCode Problems'
                }
                className={`neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer min-h-[38px] ${
                  !isLeetcodeLocked && viewTrack === 'leetcode' ? 'active-lang' : ''
                } ${isLeetcodeLocked ? 'opacity-75' : ''}`}
                style={isLeetcodeLocked ? { color: 'var(--amber-warn)' } : undefined}
              >
                {isLeetcodeLocked && <Lock className="w-3.5 h-3.5 shrink-0" />}
                <span>LeetCode</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewTrack === 'topics'}
                onClick={() => setViewTrack('topics')}
                className={`neu-keycap rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer min-h-[38px] ${
                  viewTrack === 'topics' ? 'active-lang' : ''
                }`}
              >
                Topics
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                setActiveModal(null);
              }}
              aria-label="Close level map"
              className="neu-keycap rounded-xl p-2 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Language Tabs + Utility Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {LANGUAGE_LIST.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewLang(tab.id)}
                className={`neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer min-h-[38px] ${
                  viewLang === tab.id ? 'active-lang' : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openNotes(viewLang)}
              className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer min-h-[38px]"
              style={{ color: 'var(--cyber-cyan)' }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{viewMeta.label} Notes</span>
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer min-h-[38px]"
                style={{ color: 'var(--laser-pink)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Save</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--laser-pink)' }}>
                  Clear stars?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    setConfirmReset(false);
                  }}
                  className="neu-keycap rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer min-h-[36px]"
                  style={{ color: 'var(--laser-pink)' }}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="neu-keycap rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer min-h-[36px]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Grouped 3-Tier Level Grid (10 levels per tier, 5 columns x 2 rows = balanced symmetry) */}
        <div className="flex-1 min-h-0 neu-inset rounded-2xl p-4 sm:p-5 overflow-y-auto space-y-6">
          {TIER_SECTIONS.map((section) => {
            const slice = levels.slice(section.start, section.end);
            const clearedInTier = slice.filter((l) => (starsArr[l.index] || 0) > 0).length;

            return (
              <section key={section.tier} className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-black/10 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider"
                      style={{ color: section.accent }}
                    >
                      {section.tier}
                    </span>
                    <span
                      className="font-code text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      Rounds {section.rangeLabel} ·{' '}
                      {viewTrack === 'leetcode' ? 'Untimed' : section.timeLabel}
                    </span>
                  </div>
                  <span
                    className="font-code text-xs font-semibold tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {clearedInTier}/10 Cleared
                  </span>
                </div>

                <div className="grid grid-cols-1 min-[460px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                  {slice.map((lvl) => {
                    const isCurrent =
                      typingState.track === viewTrack &&
                      typingState.lang === viewLang &&
                      typingState.levelIndex === lvl.index;
                    const earnedStars = starsArr[lvl.index] || 0;
                    const cleanTitle = lvl.title.replace(/^\d+\.\s*/, '');

                    return (
                      <button
                        key={lvl.index}
                        type="button"
                        title={lvl.title}
                        onClick={() => {
                          selectLevel(viewLang, lvl.index, viewTrack);
                          setActiveModal(null);
                        }}
                        className={`neu-keycap rounded-xl p-3.5 text-left flex flex-col justify-between h-[116px] w-full min-w-0 cursor-pointer ${
                          isCurrent ? 'active-lang' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full shrink-0">
                          <span className="font-code text-xs font-bold tabular-nums">
                            #{String(lvl.index + 1).padStart(2, '0')}
                          </span>
                          <span
                            className="font-code text-[11px] font-semibold tabular-nums shrink-0"
                            style={{
                              color:
                                viewTrack === 'leetcode' ? 'var(--text-muted)' : section.accent,
                            }}
                          >
                            {viewTrack === 'leetcode' ? 'Untimed' : `${lvl.timeLimitSec}s`}
                          </span>
                        </div>

                        <span className="text-xs font-semibold leading-snug w-full break-words whitespace-normal line-clamp-2 my-auto py-1">
                          {cleanTitle}
                        </span>

                        <div className="flex items-center justify-between gap-1.5 w-full pt-1.5 border-t border-black/5 dark:border-white/5 shrink-0">
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3].map((slot) => (
                              <Star
                                key={slot}
                                className="w-3.5 h-3.5 shrink-0"
                                style={{
                                  color:
                                    slot <= earnedStars ? 'var(--amber-warn)' : 'var(--text-muted)',
                                  fill:
                                    slot <= earnedStars ? 'var(--amber-warn)' : 'transparent',
                                  opacity: slot <= earnedStars ? 1 : 0.35,
                                }}
                              />
                            ))}
                          </div>
                          {isCurrent && (
                            <span
                              className="font-code text-[10px] font-bold uppercase tracking-wide"
                              style={{ color: 'var(--accent-primary)' }}
                            >
                              Active
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
