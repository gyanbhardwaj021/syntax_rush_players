import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Terminal, Trash2 } from 'lucide-react';
import { LANGUAGE_META_MAP } from '../data/languageMeta';
import { useGame } from '../context/GameContext';
import type { LanguageId, PracticeTrack } from '../types/game';
import { executeCode, prepareSnippetForCompiler, type RunResult } from '../utils/codeRunner';

const AUTO_CLEAR_MS = 15_000;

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
    return `<style>${baseCss}\n${trimmed}</style><div class="wrap card panel header row grid hero bar gate raised well workspace cases toolbar console tabs accepted-box case-tabs tag-grid judge-split term-dark testbar"><h2 class="title">CSS Preview</h2><div class="case-tabs"><span class="tab">Case 1</span><span class="tab">Case 2</span></div><p class="easy pass">Styled preview <span class="gutter">01</span> <code>[0, 1]</code> <kbd>Ctrl</kbd></p><button class="btn key submit-btn" type="button">Submit</button> <input type="text" placeholder="Input" /> <a class="skip" href="#out">Skip</a></div>`;
  }
  return `<style>${baseCss}</style>${trimmed}`;
}

export function CodeOutputPanel() {
  const { typingState } = useGame();
  const { track, lang, levelIndex, targetCode, snippetTitle, completed } = typingState;
  const langMeta = LANGUAGE_META_MAP[lang];

  const [running, setRunning] = useState(false);
  const [runningLang, setRunningLang] = useState<LanguageId>(lang);
  const [output, setOutput] = useState<OutputSnapshot | null>(null);
  const [autoClearSec, setAutoClearSec] = useState<number | null>(null);

  const runSeqRef = useRef(0);
  const lastAutoRunKeyRef = useRef('');
  const prevScopeRef = useRef(`${track}:${lang}`);

  const clearOutput = useCallback(() => {
    runSeqRef.current += 1;
    setRunning(false);
    setOutput(null);
    setAutoClearSec(null);
  }, []);

  // Clear stale output if user manually switches language or track
  useEffect(() => {
    const scope = `${track}:${lang}`;
    if (prevScopeRef.current !== scope) {
      prevScopeRef.current = scope;
      clearOutput();
    }
  }, [clearOutput, lang, track]);

  const runSnippet = useCallback(
    async (
      targetTrack: PracticeTrack,
      targetLang: LanguageId,
      rawCode: string,
      title: string,
      targetLevelIndex: number,
    ) => {
      const seq = ++runSeqRef.current;
      setRunning(true);
      setRunningLang(targetLang);
      setAutoClearSec(null);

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

        const prepared = prepareSnippetForCompiler(
          targetLang,
          rawCode,
          targetLevelIndex,
          targetTrack,
        );
        const needsSampleStdin =
          /\b(?:scanf|std::cin|getline|Scanner|input\s*\()/i.test(prepared);
        const sampleStdin = needsSampleStdin ? '21\nSYNTAX RUSH\n' : '';
        const res = await executeCode(targetLang, prepared, sampleStdin);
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
    const key = `${track}:${lang}:${levelIndex}:${targetCode}`;
    if (lastAutoRunKeyRef.current === key) return;
    lastAutoRunKeyRef.current = key;
    void runSnippet(track, lang, targetCode, snippetTitle, levelIndex);
  }, [completed, lang, levelIndex, runSnippet, snippetTitle, targetCode, track]);

  // Auto-clear output 15 seconds after code finishes running
  useEffect(() => {
    if (!output || running) {
      setAutoClearSec(null);
      return;
    }

    const deadlineMs = Date.now() + AUTO_CLEAR_MS;
    setAutoClearSec(Math.ceil(AUTO_CLEAR_MS / 1000));

    const tickId = window.setInterval(() => {
      const remainingMs = deadlineMs - Date.now();
      if (remainingMs <= 0) {
        window.clearInterval(tickId);
        setOutput(null);
        setAutoClearSec(null);
      } else {
        setAutoClearSec(Math.ceil(remainingMs / 1000));
      }
    }, 250);

    return () => window.clearInterval(tickId);
  }, [output, running]);

  return (
    <section
      aria-label="Typed code output runner"
      className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-3 h-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 shrink-0" style={{ color: 'var(--neon-green)' }} />
          <h2 className="font-display text-sm sm:text-base font-bold">
            Code Output
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
            Round {levelIndex + 1} · <span className="font-code">{langMeta.fileName}</span>
          </span>

          {output && (
            <button
              type="button"
              onClick={clearOutput}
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
            onClick={() => void runSnippet(track, lang, targetCode, snippetTitle, levelIndex)}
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
        className="neu-inset rounded-xl p-4 flex flex-col gap-2.5 flex-1 min-h-[190px] max-h-[290px] sm:max-h-[320px] overflow-auto"
      >
        {running && !output ? (
          <p className="font-code text-xs sm:text-sm" style={{ color: 'var(--cyber-cyan)' }}>
            Running {LANGUAGE_META_MAP[runningLang].label} code...
          </p>
        ) : !output ? (
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Type and complete the snippet on the left to see its live output automatically, or click{' '}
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
                {autoClearSec !== null && (
                  <span style={{ color: 'var(--cyber-cyan)' }}>
                    {' '}
                    · Auto-clear {autoClearSec}s
                  </span>
                )}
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
                className="w-full min-h-[140px] flex-1 rounded-lg bg-white border-0"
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
    </section>
  );
}
