import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Lock, Play, Search, Sparkles, X } from 'lucide-react';
import { getCampaignsForTrack, personalizeSnippet } from '../../data/campaigns';
import { LANGUAGE_LIST, LANGUAGE_META_MAP } from '../../data/languageMeta';
import { getKnowledgeForTrack } from '../../data/topicKnowledge';
import { useGame } from '../../context/GameContext';
import type { DifficultyTier, PracticeTrack } from '../../types/game';

type TierFilter = 'All' | DifficultyTier;

export function NotesModal() {
  const {
    activeModal,
    setActiveModal,
    notesLang,
    setNotesLang,
    typingState,
    progress,
    isLeetcodeLocked,
    selectLevel,
  } = useGame();

  const [notesTrack, setNotesTrack] = useState<PracticeTrack>(typingState.track);
  const [tierFilter, setTierFilter] = useState<TierFilter>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (activeModal === 'notes') {
      setNotesTrack(typingState.track);
    }
  }, [activeModal, typingState.track]);

  const langMeta = LANGUAGE_META_MAP[notesLang];
  const levels = getCampaignsForTrack(notesTrack)[notesLang];
  const knowledgeList = getKnowledgeForTrack(notesTrack)[notesLang];

  const isViewingActiveTrackAndLang =
    notesTrack === typingState.track && notesLang === typingState.lang;
  const activeTopicLevel = isViewingActiveTrackAndLang ? levels[typingState.levelIndex] : null;
  const activeTopicNote = isViewingActiveTrackAndLang
    ? knowledgeList[typingState.levelIndex]
    : null;

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return levels
      .map((lvl, idx) => ({
        lvl,
        note: knowledgeList[idx],
      }))
      .filter(({ lvl, note }) => {
        if (tierFilter !== 'All' && lvl.tier !== tierFilter) return false;
        if (!q) return true;
        const haystack = `${lvl.title} ${note.concept} ${note.syntaxRule} ${note.targetPattern}`.toLowerCase();
        return haystack.includes(q);
      });
  }, [knowledgeList, levels, query, tierFilter]);

  if (activeModal !== 'notes') return null;

  const getTierColor = (tier: DifficultyTier) =>
    tier === 'Hard'
      ? 'var(--laser-pink)'
      : tier === 'Moderate'
        ? 'var(--amber-warn)'
        : 'var(--neon-green)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 72%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notes-modal-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-4xl max-h-[90vh] p-5 sm:p-6 flex flex-col gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 shrink-0" style={{ color: 'var(--cyber-cyan)' }} />
            <div className="min-w-0">
              <h2 id="notes-modal-title" className="font-display text-lg font-bold">
                Language &amp; Topic Short Notes
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Quick study notes for each language and every snippet you type
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close short notes"
            className="neu-keycap rounded-xl p-2 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Language & Track Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Select language short notes"
          >
            {LANGUAGE_LIST.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={notesLang === tab.id}
                onClick={() => setNotesLang(tab.id)}
                className={`neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                  notesLang === tab.id ? 'active-lang' : ''
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Select notes track">
            <button
              type="button"
              role="tab"
              aria-selected={notesTrack === 'leetcode'}
              onClick={() => setNotesTrack('leetcode')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                notesTrack === 'leetcode' ? 'active-lang' : ''
              }`}
            >
              LeetCode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={notesTrack === 'topics'}
              onClick={() => setNotesTrack('topics')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                notesTrack === 'topics' ? 'active-lang' : ''
              }`}
            >
              Topics
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={notesTrack === 'bank'}
              onClick={() => setNotesTrack('bank')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                notesTrack === 'bank' ? 'active-lang' : ''
              }`}
            >
              Q-Bank
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-4">
          {/* Full Language Short Note */}
          <section
            aria-label={`${langMeta.label} language overview`}
            className="neu-inset rounded-2xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm sm:text-base font-bold" style={{ color: 'var(--cyber-cyan)' }}>
                {langMeta.label} — Full Language Short Note
              </h3>
              <span className="font-code text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                {levels.length} {notesTrack === 'bank' ? 'Bank Problems' : 'Topics'} · Easy / Moderate / Hard
              </span>
            </div>

            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {langMeta.shortNote.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="neu-raised-sm rounded-xl p-3 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wide block" style={{ color: 'var(--accent-primary)' }}>
                  Syntax Style
                </span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {langMeta.shortNote.syntaxStyle}
                </p>
              </div>

              <div className="neu-raised-sm rounded-xl p-3 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wide block" style={{ color: 'var(--neon-green)' }}>
                  Variables &amp; Types
                </span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {langMeta.shortNote.variablesRule}
                </p>
              </div>

              <div className="neu-raised-sm rounded-xl p-3 space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wide block" style={{ color: 'var(--amber-warn)' }}>
                  Typing Watch-Out
                </span>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {langMeta.shortNote.typingTip}
                </p>
              </div>
            </div>
          </section>

          {/* Active Topic Spotlight */}
          {activeTopicLevel && activeTopicNote && (
            <section
              aria-label="Current round topic short note"
              className="neu-inset rounded-2xl p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <h3 className="font-display text-sm font-bold">
                    Current Round Note — #{String(activeTopicLevel.index + 1).padStart(2, '0')}{' '}
                    {activeTopicLevel.title.replace(/^\d+\.\s*/, '')}
                  </h3>
                </div>
                <span
                  className="font-code text-xs font-semibold"
                  style={{ color: getTierColor(activeTopicLevel.tier) }}
                >
                  {activeTopicLevel.tier} ·{' '}
                  {notesTrack === 'topics' ? `${activeTopicLevel.timeLimitSec}s` : 'Untimed'}
                </span>
              </div>

              <p className="text-xs font-semibold" style={{ color: 'var(--cyber-cyan)' }}>
                {activeTopicNote.concept}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {activeTopicNote.syntaxRule}
              </p>
              <pre
                className="neu-inset-sm rounded-xl px-3 py-2 font-code text-xs whitespace-pre-wrap break-words m-0"
                style={{ color: 'var(--neon-green)' }}
              >
                {personalizeSnippet(activeTopicNote.targetPattern, progress.callsign)}
              </pre>
            </section>
          )}

          {/* All 30 Topic Short Notes */}
          <section aria-label={`${langMeta.label} topic short notes`} className="neu-inset rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-sm font-bold">
                All {langMeta.label} {notesTrack === 'bank' ? 'Bank Notes' : 'Topic Notes'} ({filteredTopics.length}/{levels.length})
              </h3>

              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Easy', 'Moderate', 'Hard'] as TierFilter[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setTierFilter(tier)}
                    className={`neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                      tierFilter === tier ? 'active-lang' : ''
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search
                className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Search ${langMeta.label} topic or syntax rule...`}
                aria-label={`Search ${langMeta.label} topic notes`}
                className="neu-input w-full rounded-xl pl-9 pr-3.5 py-2 text-xs"
              />
            </div>

            {filteredTopics.length === 0 ? (
              <p className="text-xs py-4 text-center" style={{ color: 'var(--text-muted)' }}>
                No matching topics found. Try clearing the search or tier filter.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredTopics.map(({ lvl, note }) => {
                  const isCurrent =
                    isViewingActiveTrackAndLang && typingState.levelIndex === lvl.index;

                  return (
                    <article
                      key={lvl.index}
                      className={`neu-raised-sm rounded-xl p-3.5 flex flex-col justify-between gap-2.5 ${
                        isCurrent ? 'ring-1 ring-[var(--accent-primary)]' : ''
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span
                              className="font-code text-[11px] font-bold tabular-nums mr-1.5"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              #{String(lvl.index + 1).padStart(2, '0')}
                            </span>
                            <span className="text-xs sm:text-sm font-bold leading-snug break-words">
                              {lvl.title.replace(/^\d+\.\s*/, '')}
                            </span>
                          </div>

                          <span
                            className="font-code text-[11px] font-semibold whitespace-nowrap shrink-0"
                            style={{ color: getTierColor(lvl.tier) }}
                          >
                            {lvl.tier} · {notesTrack === 'topics' ? `${lvl.timeLimitSec}s` : 'Untimed'}
                          </span>
                        </div>

                        <p className="text-xs font-semibold" style={{ color: 'var(--cyber-cyan)' }}>
                          {note.concept}
                        </p>

                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                          {note.syntaxRule}
                        </p>
                      </div>

                      <div className="space-y-2 pt-1">
                        <pre
                          className="neu-inset-sm rounded-lg px-2.5 py-1.5 font-code text-[11px] whitespace-pre-wrap break-words m-0"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {personalizeSnippet(note.targetPattern, progress.callsign)}
                        </pre>

                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[11px] font-semibold"
                            style={{
                              color: isCurrent
                                ? 'var(--accent-primary)'
                                : 'var(--text-muted)',
                            }}
                          >
                            {isCurrent ? 'Active Round' : `Level ${lvl.index + 1}`}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (isLeetcodeLocked && notesTrack !== 'topics') {
                                setActiveModal('profile');
                                return;
                              }
                              selectLevel(notesLang, lvl.index, notesTrack);
                              setActiveModal(null);
                            }}
                            className="neu-keycap rounded-lg px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                            style={{
                              color:
                                isLeetcodeLocked && notesTrack !== 'topics'
                                  ? 'var(--amber-warn)'
                                  : 'var(--neon-green)',
                            }}
                          >
                            {isLeetcodeLocked && notesTrack !== 'topics' ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            <span>
                              {isLeetcodeLocked && notesTrack !== 'topics'
                                ? 'Intermediate+'
                                : isCurrent
                                  ? 'Resume'
                                  : 'Practice'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
