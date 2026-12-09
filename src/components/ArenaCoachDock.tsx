import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Play, Sparkles, Terminal, Trash2 } from 'lucide-react';
import { LANGUAGE_META_MAP } from '../data/languageMeta';
import { useGame } from '../context/GameContext';
import type { LanguageId } from '../types/game';
import { executeCode, prepareSnippetForCompiler, type RunResult } from '../utils/codeRunner';
import { FormattedCoachText } from './FormattedCoachText';

interface OutputSnapshot extends RunResult {
  lang: LanguageId;
  title: string;
  htmlDoc?: string;
}

function buildHtmlPreviewDoc(snippet: string): string {
  const trimmed = snippet.trim();
  const baseCss =
    'body{font-family:system-ui,-apple-system,sans-serif;padding:12px;margin:0;color:#1e293b;background:#f8fafc;font-size:13px;}';
  if (!trimmed.startsWith('<')) {
    return `<style>${baseCss}\n${trimmed}</style><div class="wrap card panel header row grid hero bar gate raised well"><h2 class="title">CSS Preview</h2><p>Styled element preview</p><button class="btn key" type="button">Action</button> <input type="text" placeholder="Input" /></div>`;
  }
  return `<style>${baseCss}</style>${trimmed}`;
}

export function ArenaCoachDock() {
  const { typingState, aiCoach, setActiveModal } = useGame();
  const { lang, levelIndex, targetCode, snippetTitle, completed } = typingState;
  const langMeta = LANGUAGE_META_MAP[lang];

  const [running, setRunning] = useState(false);
  const [runningLang, setRunningLang] = useState<LanguageId>(lang);
  const [output, setOutput] = useState<OutputSnapshot | null>(null);
  const runSeqRef = useRef(0);
  const lastAutoRunKeyRef = useRef('');

  const {
    coachLang,
    setCoachLang,
    insight,
    aiLoading,
    requestGroqCoach,
  } = aiCoach;

  const runSnippet = useCallback(
    async (targetLang: LanguageId, rawCode: string, title: string) => {
      const seq = ++runSeqRef.current;
      setRunning(true);
      setRunningLang(targetLang);

      try {
        if (targetLang === 'htmlcss') {
          const htmlDoc = buildHtmlPreviewDoc(rawCode);
          const res = await executeCode('htmlcss', htmlDoc, '');
          if (runSeqRef.current !== seq) return;
          setOutput({
            ...res,
            lang: targetLang,
            title,
            htmlDoc,
          });
          return;
        }

        const prepared = prepareSnippetForCompiler(targetLang, rawCode);
        const res = await executeCode(targetLang, prepared, '');
        if (runSeqRef.current !== seq) return;
        setOutput({
          ...res,
          lang: targetLang,
          title,
        });
      } catch (err) {
        if (runSeqRef.current !== seq) return;
        setOutput({
          stdout: '',
          stderr: err instanceof Error ? err.message : 'Unable to execute snippet.',
          exitCode: 1,
          durationMs: 0,
          runtime: 'Output Runner',
          lang: targetLang,
          title,
        });
      } finally {
        if (runSeqRef.current === seq) {
          setRunning(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (!completed) {
      lastAutoRunKeyRef.current = '';
      return;
    }
    const key = `${lang}:${levelIndex}:${targetCode}`;
    if (lastAutoRunKeyRef.current === key) return;
    lastAutoRunKeyRef.current = key;
    void runSnippet(lang, targetCode, snippetTitle);
  }, [completed, lang, levelIndex, runSnippet, snippetTitle, targetCode]);

  const calibrationPct = Math.min(
    100,
    Math.round((insight.roundsCompleted / insight.minRounds) * 100),
  );

  return (
    <section
      aria-label="Typed code output and AI coach dock"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch"
    >
      {/* Left Card — Live Output of Typed Code */}
      <article className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-3 lg:col-span-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 shrink-0" style={{ color: 'var(--neon-green)' }} />
            <h2 className="font-display text-sm sm:text-base font-bold">
              Code Output
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
              Round {levelIndex + 1} · {langMeta.label}
            </span>

            {output && (
              <button
                type="button"
                onClick={() => setOutput(null)}
                aria-label="Clear code output"
                className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}

            <button
              type="button"
              disabled={running}
              onClick={() => void runSnippet(lang, targetCode, snippetTitle)}
              className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              style={{ color: 'var(--neon-green)' }}
            >
              <Play className="w-3 h-3" />
              <span>{running ? 'Running...' : 'Run'}</span>
            </button>
          </div>
        </div>

        <div
          role="region"
          aria-live="polite"
          aria-label="Typed snippet execution output"
          className="neu-inset rounded-xl p-4 flex flex-col gap-2.5 flex-1 min-h-[150px] overflow-auto"
        >
          {running && !output ? (
            <p className="font-code text-xs sm:text-sm" style={{ color: 'var(--cyber-cyan)' }}>
              Running {LANGUAGE_META_MAP[runningLang].label} code...
            </p>
          ) : !output ? (
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Type and complete the snippet above to see its live output automatically, or click{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Run</strong> to preview Round{' '}
              {levelIndex + 1} ({langMeta.label}) output now.
            </p>
          ) : (
            <>
              <div
                className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-code tabular-nums pb-2 border-b border-black/10 dark:border-white/10"
                style={{ color: 'var(--text-muted)' }}
              >
                <span className="truncate font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {output.title}
                </span>
                <span className="whitespace-nowrap">
                  {output.runtime} · {output.durationMs} ms ·{' '}
                  <span
                    className="font-semibold"
                    style={{
                      color: output.exitCode === 0 ? 'var(--neon-green)' : 'var(--laser-pink)',
                    }}
                  >
                    {output.exitCode === 0 ? 'Exit 0' : `Exit ${output.exitCode}`}
                  </span>
                </span>
              </div>

              {running && (
                <p className="font-code text-xs" style={{ color: 'var(--cyber-cyan)' }}>
                  Updating output...
                </p>
              )}

              {output.lang === 'htmlcss' && output.htmlDoc ? (
                <iframe
                  title="Typed HTML and CSS live output"
                  sandbox=""
                  srcDoc={output.htmlDoc}
                  className="w-full min-h-[110px] flex-1 rounded-lg bg-white border-0"
                />
              ) : (
                <>
                  {output.stdout && (
                    <pre
                      className="font-code text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words m-0"
                      style={{ color: 'var(--neon-green)' }}
                    >
                      {output.stdout}
                    </pre>
                  )}

                  {output.stderr && (
                    <pre
                      className="font-code text-xs leading-relaxed whitespace-pre-wrap break-words m-0"
                      style={{ color: 'var(--laser-pink)' }}
                    >
                      {output.stderr}
                    </pre>
                  )}

                  {!output.stdout && !output.stderr && (
                    <p className="font-code text-xs" style={{ color: 'var(--text-muted)' }}>
                      Executed cleanly with no console output (Exit {output.exitCode}).
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </article>

      {/* Right Card — 5-Question AI Coach Calibration */}
      <article className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-3 lg:col-span-7">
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
