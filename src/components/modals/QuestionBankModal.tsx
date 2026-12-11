import { useEffect, useMemo, useState } from 'react';
import { Layers, Lock, Play, Search, Star, X } from 'lucide-react';
import { LANGUAGE_LIST, LANGUAGE_META_MAP } from '../../data/languageMeta';
import { QUESTION_BANK, TOTAL_BANK_QUESTIONS } from '../../data/questionBank';
import { useGame } from '../../context/GameContext';
import type { DifficultyTier, LanguageId } from '../../types/game';

type TierFilter = 'All' | DifficultyTier;

export function QuestionBankModal() {
  const { activeModal, setActiveModal, progress, typingState, isLeetcodeLocked, selectLevel } =
    useGame();

  const [viewLang, setViewLang] = useState<LanguageId>(typingState.lang);
  const [tierFilter, setTierFilter] = useState<TierFilter>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (activeModal === 'bank') {
      setViewLang(typingState.lang);
    }
  }, [activeModal, typingState.lang]);

  const items = QUESTION_BANK[viewLang];
  const viewMeta = LANGUAGE_META_MAP[viewLang];
  const bankStarsMap = progress.bankStars || {};

  const clearedInLang = items.filter((item) => (bankStarsMap[item.id] || 0) > 0).length;
  const totalClearedBank = Object.values(QUESTION_BANK)
    .flat()
    .filter((item) => (bankStarsMap[item.id] || 0) > 0).length;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (tierFilter !== 'All' && item.tier !== tierFilter) return false;
      if (!q) return true;
      const haystack =
        `${item.title} ${item.category} ${item.prompt} ${item.sampleCase} ${item.concept}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, tierFilter]);

  if (activeModal !== 'bank') return null;

  const getTierColor = (tier: DifficultyTier) =>
    tier === 'Hard'
      ? 'var(--laser-pink)'
      : tier === 'Moderate'
        ? 'var(--amber-warn)'
        : 'var(--neon-green)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 74%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="question-bank-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-5xl max-h-[90vh] p-4 sm:p-6 flex flex-col gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Layers className="w-5 h-5 shrink-0" style={{ color: 'var(--neon-green)' }} />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h2
                  id="question-bank-title"
                  className="font-display text-lg sm:text-xl font-bold tracking-tight"
                >
                  LeetCode Question Bank
                </h2>
                <span
                  className="font-code text-xs font-bold tabular-nums"
                  style={{ color: 'var(--neon-green)' }}
                >
                  {totalClearedBank}/{TOTAL_BANK_QUESTIONS} Solved
                </span>
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {viewMeta.label} · 15 Fresh Non-Repeated Problems · Skeleton + Output Runner Ready
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close question bank"
            className="neu-keycap rounded-xl p-2 cursor-pointer shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Select question bank language"
          >
            {LANGUAGE_LIST.map((tab) => {
              const langSolved = QUESTION_BANK[tab.id].filter(
                (q) => (bankStarsMap[q.id] || 0) > 0,
              ).length;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={viewLang === tab.id}
                  onClick={() => setViewLang(tab.id)}
                  className={`neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer min-h-[38px] whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    viewLang === tab.id ? 'active-lang' : ''
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-code text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {langSolved}/15
                  </span>
                </button>
              );
            })}
          </div>

          <span className="font-code text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {viewMeta.label}: {clearedInLang}/15 Cleared
          </span>
        </div>

        {/* Difficulty Filters & Search */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty">
            {(['All', 'Easy', 'Moderate', 'Hard'] as TierFilter[]).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`neu-keycap rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer min-h-[36px] whitespace-nowrap shrink-0 ${
                  tierFilter === tier ? 'active-lang' : ''
                }`}
                style={{
                  color:
                    tierFilter === tier && tier !== 'All'
                      ? getTierColor(tier)
                      : undefined,
                }}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="relative flex-1 min-w-[210px] max-w-sm">
            <Search
              className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${viewMeta.label} bank questions...`}
              aria-label={`Search ${viewMeta.label} question bank`}
              className="neu-input w-full rounded-xl pl-9 pr-3.5 py-2 text-xs min-h-[36px]"
            />
          </div>
        </div>

        {/* Question Grid */}
        <div className="flex-1 min-h-0 neu-inset rounded-2xl p-4 sm:p-5 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-semibold">No matching bank questions found</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Clear the search box or switch difficulty filter to view all 15 {viewMeta.label} problems.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredItems.map((item) => {
                const isActive =
                  typingState.track === 'bank' &&
                  typingState.lang === viewLang &&
                  typingState.levelIndex === item.index;
                const earnedStars = bankStarsMap[item.id] || 0;
                const tierColor = getTierColor(item.tier);

                return (
                  <article
                    key={item.id}
                    className={`neu-raised-sm rounded-xl p-4 flex flex-col justify-between gap-3 ${
                      isActive ? 'ring-1 ring-[var(--accent-primary)]' : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold leading-snug break-words">
                          {item.title}
                        </h3>
                        <span
                          className="font-code text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums"
                          style={{ color: tierColor }}
                        >
                          {item.tier} · Untimed
                        </span>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <span style={{ color: 'var(--cyber-cyan)' }}>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-code text-[11px] truncate max-w-full">
                          {item.sampleCase}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                        {item.prompt}
                      </p>

                      <pre
                        className="neu-inset-sm rounded-lg px-3 py-2 font-code text-[11px] leading-relaxed whitespace-pre-wrap break-words m-0 max-h-[112px] overflow-y-auto"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {item.code}
                      </pre>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/10 dark:border-white/10">
                      <div
                        className="flex items-center gap-1"
                        aria-label={`Earned ${earnedStars} of 3 stars`}
                      >
                        {[1, 2, 3].map((slot) => (
                          <Star
                            key={slot}
                            className="w-3.5 h-3.5 shrink-0"
                            style={{
                              color:
                                slot <= earnedStars ? 'var(--amber-warn)' : 'var(--text-muted)',
                              fill: slot <= earnedStars ? 'var(--amber-warn)' : 'transparent',
                              opacity: slot <= earnedStars ? 1 : 0.35,
                            }}
                          />
                        ))}
                        <span
                          className="font-code text-[11px] ml-1.5 tabular-nums"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          #{String(item.index + 1).padStart(2, '0')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (isLeetcodeLocked) {
                            setActiveModal('profile');
                            return;
                          }
                          selectLevel(viewLang, item.index, 'bank');
                          setActiveModal(null);
                        }}
                        className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[36px]"
                        style={{
                          color: isLeetcodeLocked
                            ? 'var(--amber-warn)'
                            : isActive
                              ? 'var(--accent-primary)'
                              : 'var(--neon-green)',
                        }}
                      >
                        {isLeetcodeLocked ? (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Play className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {isLeetcodeLocked
                            ? 'Intermediate+'
                            : isActive
                              ? 'Loaded in Arena'
                              : 'Load Skeleton'}
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
