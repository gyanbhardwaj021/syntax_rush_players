import { BookOpen, Bot, ExternalLink, Sparkles } from 'lucide-react';
import { LANGUAGE_META_MAP } from '../data/languageMeta';
import { TOPIC_KNOWLEDGE } from '../data/topicKnowledge';
import { useGame } from '../context/GameContext';
import { FormattedCoachText } from './FormattedCoachText';

export function ArenaCoachDock() {
  const { typingState, aiCoach, setActiveModal } = useGame();
  const { lang, levelIndex } = typingState;
  const knowledge = TOPIC_KNOWLEDGE[lang][levelIndex];
  const langMeta = LANGUAGE_META_MAP[lang];

  const {
    coachLang,
    setCoachLang,
    insight,
    aiLoading,
    requestGroqCoach,
  } = aiCoach;

  const calibrationPct = Math.min(
    100,
    Math.round((insight.roundsCompleted / insight.minRounds) * 100),
  );

  return (
    <section
      aria-label="Topic knowledge and AI coach dock"
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      {/* Left Card — Topic Knowledge (Active from Round 1) */}
      <article className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 shrink-0" style={{ color: 'var(--cyber-cyan)' }} />
            <h2 className="font-display text-sm sm:text-base font-bold">
              Topic Knowledge
            </h2>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Round {levelIndex + 1} Concept
            </span>
            <a
              href={langMeta.docsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
              style={{ color: 'var(--cyber-cyan)' }}
            >
              <span>{langMeta.docsLabel}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="neu-inset rounded-xl p-4 flex flex-col gap-2.5 flex-1">
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            {knowledge.concept}
          </p>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {knowledge.syntaxRule}
          </p>
          <div className="pt-1 flex items-baseline gap-2 text-xs">
            <span className="font-semibold shrink-0" style={{ color: 'var(--accent-primary)' }}>
              Pattern:
            </span>
            <code className="font-code break-all" style={{ color: 'var(--neon-green)' }}>
              {knowledge.targetPattern}
            </code>
          </div>
        </div>
      </article>

      {/* Right Card — 5-Question AI Coach Calibration */}
      <article className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-display text-sm sm:text-base font-bold">
              AI Coach Telemetry
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Both / English / Hinglish toggle */}
            <div className="flex items-center gap-1" role="group" aria-label="Coach language">
              <button
                type="button"
                onClick={() => setCoachLang('both')}
                className={`neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  coachLang === 'both' ? 'active-lang' : ''
                }`}
              >
                Both
              </button>
              <button
                type="button"
                onClick={() => setCoachLang('en')}
                className={`neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  coachLang === 'en' ? 'active-lang' : ''
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setCoachLang('hinglish')}
                className={`neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  coachLang === 'hinglish' ? 'active-lang' : ''
                }`}
              >
                Hinglish
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal('coach')}
              className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--accent-primary)' }}
            >
              Open Mentor
            </button>
          </div>
        </div>

        <div className="neu-inset rounded-xl p-4 flex flex-col gap-3 flex-1">
          {!insight.ready ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                <span>5-Round Calibration</span>
                <span className="font-code tabular-nums" style={{ color: 'var(--accent-primary)' }}>
                  {insight.roundsCompleted}/{insight.minRounds}
                </span>
              </div>

              <div className="neu-raised-sm h-2.5 w-full rounded-full overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{
                    width: `${calibrationPct}%`,
                    backgroundColor: 'var(--accent-primary)',
                  }}
                />
              </div>

              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {insight.headline}
              </p>

              {insight.roundsCompleted > 0 && (
                <div className="flex flex-wrap items-center gap-3 text-xs font-code tabular-nums">
                  <span style={{ color: 'var(--cyber-cyan)' }}>
                    Avg {insight.avgWpm.toFixed(1)} WPM
                  </span>
                  <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                    ·
                  </span>
                  <span style={{ color: 'var(--neon-green)' }}>
                    {insight.avgAccuracy.toFixed(1)}% Acc
                  </span>
                  {insight.topMistakes.length > 0 && (
                    <>
                      <span aria-hidden="true" style={{ color: 'var(--text-muted)' }}>
                        ·
                      </span>
                      <span style={{ color: 'var(--laser-pink)' }}>
                        Tracking {insight.topMistakes.map((m) => m.key).join(', ')}
                      </span>
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold font-code tabular-nums"
                  style={{ color: 'var(--cyber-cyan)' }}
                >
                  {insight.headline}
                </span>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void requestGroqCoach()}
                  className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{aiLoading ? 'Analyzing...' : 'Groq Tip'}</span>
                </button>
              </div>

              {insight.aiEnhanced && (insight.aiEnglish || insight.aiHinglish || insight.aiSummary) ? (
                <div className="flex flex-col gap-3">
                  {(coachLang === 'both' || coachLang === 'en') && (insight.aiEnglish || insight.aiSummary) && (
                    <div className="space-y-1.5">
                      <span
                        className="text-xs font-semibold block"
                        style={{ color: 'var(--cyber-cyan)' }}
                      >
                        English Plan
                      </span>
                      <FormattedCoachText
                        text={insight.aiEnglish || insight.aiSummary || ''}
                        accentColor="var(--cyber-cyan)"
                      />
                    </div>
                  )}

                  {(coachLang === 'both' || coachLang === 'hinglish') && (insight.aiHinglish || insight.aiSummary) && (
                    <div
                      className={`space-y-1.5 ${
                        coachLang === 'both' ? 'pt-2.5 border-t border-black/10 dark:border-white/10' : ''
                      }`}
                    >
                      <span
                        className="text-xs font-semibold block"
                        style={{ color: 'var(--neon-green)' }}
                      >
                        Hinglish Plan
                      </span>
                      <FormattedCoachText
                        text={insight.aiHinglish || insight.aiSummary || ''}
                        accentColor="var(--neon-green)"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <ul className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
                  <li style={{ color: 'var(--text-primary)' }}>
                    <span className="font-semibold" style={{ color: 'var(--laser-pink)' }}>
                      Weak Keys:
                    </span>{' '}
                    {insight.accuracyTip}
                  </li>
                  <li style={{ color: 'var(--text-primary)' }}>
                    <span className="font-semibold" style={{ color: 'var(--cyber-cyan)' }}>
                      Speed Trend:
                    </span>{' '}
                    {insight.speedTip}
                  </li>
                  <li style={{ color: 'var(--text-primary)' }}>
                    <span className="font-semibold" style={{ color: 'var(--amber-warn)' }}>
                      Streak Plan:
                    </span>{' '}
                    {insight.streakTip}
                  </li>
                </ul>
              )}

              {insight.aiError && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {insight.aiError}
                </p>
              )}
            </>
          )}
        </div>
      </article>
    </section>
  );
}
