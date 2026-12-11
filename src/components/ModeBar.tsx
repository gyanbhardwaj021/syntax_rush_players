import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  Star,
} from 'lucide-react';
import { CAMPAIGNS, getCampaignsForTrack, QUESTION_BANK, TOPIC_CAMPAIGNS } from '../data/campaigns';
import { useGame } from '../context/GameContext';

export function ModeBar() {
  const { progress, typingState, isLeetcodeLocked, selectLevel, openNotes, setActiveModal } =
    useGame();
  const { track, lang, levelIndex } = typingState;

  const activeMap = getCampaignsForTrack(track);
  const activeList = activeMap[lang];
  const currentLevel = activeList[levelIndex];
  const totalInTrack = activeList.length;

  const levelStars =
    track === 'bank'
      ? progress.bankStars?.[QUESTION_BANK[lang][levelIndex]?.id ?? ''] ?? 0
      : track === 'topics'
        ? progress.topicStars?.[lang]?.[levelIndex] ?? 0
        : progress.stars[lang]?.[levelIndex] ?? 0;

  const leetcodeTierLevels = CAMPAIGNS[lang].filter((lvl) => lvl.tier === currentLevel.tier);
  const topicTierLevels = TOPIC_CAMPAIGNS[lang].filter((lvl) => lvl.tier === currentLevel.tier);
  const bankTierLevels = QUESTION_BANK[lang].filter((lvl) => lvl.tier === currentLevel.tier);

  return (
    <section
      aria-label="Question and topic selector controls"
      className="neu-raised rounded-2xl px-4 py-3 sm:px-5 flex flex-col gap-2.5"
    >
      {/* Top Row: LeetCode + Topics + Question Bank Dropdowns + Stars + Nav Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-2.5 min-w-0">
          {/* Side-by-side Syntax Topics, LeetCode Questions & Question Bank Dropdowns */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 text-xs sm:text-sm min-w-0">
            {/* Syntax Topics Dropdown */}
            <div className="relative flex items-center min-w-0">
              <select
                aria-label="Select syntax topic"
                title="Select syntax topic"
                value={track === 'topics' ? String(levelIndex) : ''}
                onChange={(e) => {
                  if (e.target.value !== '') {
                    selectLevel(lang, Number(e.target.value), 'topics');
                  }
                }}
                className={`neu-keycap appearance-none rounded-xl pl-3 pr-8 py-2 text-xs sm:text-sm font-semibold cursor-pointer max-w-[165px] sm:max-w-[180px] xl:max-w-[205px] min-h-[40px] truncate ${
                  track === 'topics' ? 'active-lang' : ''
                }`}
                style={{
                  color: track === 'topics' ? 'var(--text-primary)' : 'var(--text-muted)',
                }}
              >
                {track !== 'topics' && (
                  <option
                    value=""
                    style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-muted)' }}
                  >
                    Topics ({currentLevel.tier})
                  </option>
                )}
                {topicTierLevels.map((lvl) => (
                  <option
                    key={lvl.index}
                    value={String(lvl.index)}
                    style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
                  >
                    {lvl.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 pointer-events-none absolute right-2.5"
                style={{ color: track === 'topics' ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                aria-hidden="true"
              />
            </div>

            {/* LeetCode Question Dropdown (Locked for Rookie stage) */}
            {isLeetcodeLocked ? (
              <button
                type="button"
                onClick={() => setActiveModal('profile')}
                aria-label="LeetCode locked for Rookie stage — open profile to switch to Intermediate"
                title="LeetCode unlocks at Intermediate stage — click to switch stage"
                className="neu-keycap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer opacity-80"
                style={{ color: 'var(--amber-warn)' }}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>LeetCode</span>
              </button>
            ) : (
              <div className="relative flex items-center min-w-0">
                <select
                  aria-label="Select LeetCode question"
                  title="Select LeetCode question"
                  value={track === 'leetcode' ? String(levelIndex) : ''}
                  onChange={(e) => {
                    if (e.target.value !== '') {
                      selectLevel(lang, Number(e.target.value), 'leetcode');
                    }
                  }}
                  className={`neu-keycap appearance-none rounded-xl pl-3 pr-8 py-2 text-xs sm:text-sm font-semibold cursor-pointer max-w-[165px] sm:max-w-[180px] xl:max-w-[205px] min-h-[40px] truncate ${
                    track === 'leetcode' ? 'active-lang' : ''
                  }`}
                  style={{
                    color: track === 'leetcode' ? 'var(--text-primary)' : 'var(--text-muted)',
                  }}
                >
                  {track !== 'leetcode' && (
                    <option
                      value=""
                      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-muted)' }}
                    >
                      LeetCode ({currentLevel.tier})
                    </option>
                  )}
                  {leetcodeTierLevels.map((lvl) => (
                    <option
                      key={lvl.index}
                      value={String(lvl.index)}
                      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
                    >
                      {lvl.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 pointer-events-none absolute right-2.5"
                  style={{ color: track === 'leetcode' ? 'var(--accent-primary)' : 'var(--text-muted)' }}
                  aria-hidden="true"
                />
              </div>
            )}

            {/* Question Bank Dropdown (Locked for Rookie stage) */}
            {isLeetcodeLocked ? (
              <button
                type="button"
                onClick={() => setActiveModal('profile')}
                aria-label="Question Bank locked for Rookie stage — open profile to switch to Intermediate"
                title="Question Bank unlocks at Intermediate stage — click to switch stage"
                className="neu-keycap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer opacity-80"
                style={{ color: 'var(--amber-warn)' }}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>Q-Bank</span>
              </button>
            ) : (
              <div className="relative flex items-center min-w-0">
                <select
                  aria-label="Select Question Bank problem"
                  title="Select fresh Question Bank problem"
                  value={track === 'bank' ? String(levelIndex) : ''}
                  onChange={(e) => {
                    if (e.target.value !== '') {
                      selectLevel(lang, Number(e.target.value), 'bank');
                    }
                  }}
                  className={`neu-keycap appearance-none rounded-xl pl-3 pr-8 py-2 text-xs sm:text-sm font-semibold cursor-pointer max-w-[165px] sm:max-w-[180px] xl:max-w-[205px] min-h-[40px] truncate ${
                    track === 'bank' ? 'active-lang' : ''
                  }`}
                  style={{
                    color: track === 'bank' ? 'var(--neon-green)' : 'var(--text-muted)',
                  }}
                >
                  {track !== 'bank' && (
                    <option
                      value=""
                      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-muted)' }}
                    >
                      Q-Bank ({currentLevel.tier})
                    </option>
                  )}
                  {bankTierLevels.map((lvl) => (
                    <option
                      key={lvl.index}
                      value={String(lvl.index)}
                      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
                    >
                      {lvl.title}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 pointer-events-none absolute right-2.5"
                  style={{ color: track === 'bank' ? 'var(--neon-green)' : 'var(--text-muted)' }}
                  aria-hidden="true"
                />
              </div>
            )}
          </div>

          {/* Earned Stars */}
          <div
            className="flex items-center justify-center gap-1.5 px-1.5 min-h-[40px] shrink-0"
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

        {/* Prev / Next / Bank / Notes */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={levelIndex <= 0}
            onClick={() => selectLevel(lang, levelIndex - 1, track)}
            aria-label="Previous level"
            className="neu-keycap rounded-xl p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-code text-xs font-semibold tabular-nums whitespace-nowrap px-1">
            {String(levelIndex + 1).padStart(2, '0')}/{totalInTrack}
          </span>

          <button
            type="button"
            disabled={levelIndex >= totalInTrack - 1}
            onClick={() => selectLevel(lang, levelIndex + 1, track)}
            aria-label="Next level"
            title="Next level"
            className="neu-keycap rounded-xl p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal(isLeetcodeLocked ? 'profile' : 'bank')}
            className={`neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              isLeetcodeLocked ? 'opacity-80' : ''
            }`}
            style={{ color: isLeetcodeLocked ? 'var(--amber-warn)' : 'var(--neon-green)' }}
            title={
              isLeetcodeLocked
                ? 'Question Bank unlocks at Intermediate stage — click to switch stage'
                : 'Browse all Question Bank problems'
            }
          >
            {isLeetcodeLocked ? (
              <Lock className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Layers className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>Bank</span>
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
      </div>
    </section>
  );
}
