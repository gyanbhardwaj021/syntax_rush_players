import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { LANGUAGE_LIST, LANGUAGE_META_MAP } from '../data/languageMeta';
import { useGame } from '../context/GameContext';
import type { LanguageId } from '../types/game';
import {
  COMPILER_STARTERS,
  executeCode,
  prepareSnippetForCompiler,
  type RunResult,
} from '../utils/codeRunner';

const STDIN_SUPPORTED: Record<LanguageId, boolean> = {
  python: true,
  c: true,
  cpp: true,
  java: true,
  javascript: false,
  htmlcss: false,
};

export function CompilerSection() {
  const { typingState, compilerImport, openNotes } = useGame();

  const [compilerLang, setCompilerLang] = useState<LanguageId>(typingState.lang);
  const [buffers, setBuffers] = useState<Record<LanguageId, string>>(() => ({
    ...COMPILER_STARTERS,
  }));
  const [stdin, setStdin] = useState('');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [htmlPreview, setHtmlPreview] = useState<string>(COMPILER_STARTERS.htmlcss);

  const code = buffers[compilerLang];
  const activeMeta = LANGUAGE_META_MAP[compilerLang];
  const lineCount = code.split('\n').length;

  useEffect(() => {
    if (!compilerImport) return;
    const prepared = prepareSnippetForCompiler(compilerImport.lang, compilerImport.code);
    setCompilerLang(compilerImport.lang);
    setBuffers((prev) => ({
      ...prev,
      [compilerImport.lang]: prepared,
    }));
    if (compilerImport.lang === 'htmlcss') {
      setHtmlPreview(prepared);
    }
    setResult(null);
  }, [compilerImport]);

  const updateCurrentCode = (next: string) => {
    setBuffers((prev) => ({
      ...prev,
      [compilerLang]: next,
    }));
    if (compilerLang === 'htmlcss') {
      setHtmlPreview(next);
    }
  };

  const handleRun = useCallback(async () => {
    if (running) return;
    if (compilerLang === 'htmlcss') {
      setHtmlPreview(code);
      const previewResult = await executeCode('htmlcss', code, '');
      setResult(previewResult);
      return;
    }

    setRunning(true);
    try {
      const res = await executeCode(compilerLang, code, stdin);
      setResult(res);
    } catch (err) {
      setResult({
        stdout: '',
        stderr: err instanceof Error ? err.message : 'Unable to reach compiler service.',
        exitCode: 1,
        durationMs: 0,
        runtime: 'Compiler Service',
      });
    } finally {
      setRunning(false);
    }
  }, [code, compilerLang, running, stdin]);

  const handleLoadCurrentLevel = () => {
    const targetLang = typingState.lang;
    const prepared = prepareSnippetForCompiler(
      targetLang,
      typingState.targetCode,
      typingState.levelIndex,
      typingState.track,
    );
    setCompilerLang(targetLang);
    setBuffers((prev) => ({
      ...prev,
      [targetLang]: prepared,
    }));
    if (targetLang === 'htmlcss') {
      setHtmlPreview(prepared);
    }
    setResult(null);
  };

  const handleResetTemplate = () => {
    const starter = COMPILER_STARTERS[compilerLang];
    setBuffers((prev) => ({
      ...prev,
      [compilerLang]: starter,
    }));
    if (compilerLang === 'htmlcss') {
      setHtmlPreview(starter);
    }
    setResult(null);
  };

  const handleClearOutput = () => {
    setResult(null);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      updateCurrentCode(next);
      window.requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <section
      id="compiler-section"
      aria-label="Interactive compiler and code sandbox"
      className="neu-raised rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl neu-raised-sm flex items-center justify-center shrink-0"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          >
            <Terminal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold tracking-tight">
              Compiler Lab
            </h2>
            <p className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>
              Test &amp; run Python, C, C++, Java, JavaScript, or HTML/CSS live · Ctrl/Cmd+Enter to run
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadCurrentLevel}
            className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            title="Import the active arena round snippet into the compiler"
          >
            <Code2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--cyber-cyan)' }} />
            <span>Load Level {typingState.levelIndex + 1}</span>
          </button>

          <button
            type="button"
            onClick={handleResetTemplate}
            className="neu-keycap rounded-xl px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            title="Reset editor to starter template"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => void handleRun()}
            className="neu-keycap rounded-xl px-4 py-2 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] disabled:opacity-50"
            style={{ color: 'var(--neon-green)' }}
          >
            <Play className="w-3.5 h-3.5 shrink-0" />
            <span>
              {running
                ? 'Running...'
                : compilerLang === 'htmlcss'
                  ? 'Render Preview'
                  : 'Run Code'}
            </span>
          </button>
        </div>
      </div>

      {/* Language Switcher (same order: Python, C, C++, Java, JavaScript, HTML/CSS) */}
      <div
        role="tablist"
        aria-label="Compiler language selector"
        className="flex flex-wrap items-center gap-2"
      >
        {LANGUAGE_LIST.map((item) => {
          const isActive = item.id === compilerLang;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setCompilerLang(item.id);
                setResult(null);
              }}
              className={`neu-keycap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                isActive ? 'active-lang' : ''
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Editor + Output Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Left: Code Editor & Optional Stdin */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-xs font-semibold font-code" style={{ color: 'var(--text-primary)' }}>
              {activeMeta.fileName} <span style={{ color: 'var(--text-muted)' }}>({activeMeta.label})</span>
            </span>
            <div className="flex items-center gap-3">
              <span
                className="font-code text-xs tabular-nums"
                style={{ color: 'var(--text-muted)' }}
              >
                {lineCount} {lineCount === 1 ? 'line' : 'lines'}
              </span>
              <button
                type="button"
                onClick={() => openNotes(compilerLang)}
                className="text-xs font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer"
                style={{ color: 'var(--cyber-cyan)' }}
              >
                <BookOpen className="w-3 h-3" />
                <span>{activeMeta.label} Notes</span>
              </button>
            </div>
          </div>

          <textarea
            aria-label={`${activeMeta.label} code editor`}
            value={code}
            onChange={(e) => updateCurrentCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="neu-input w-full rounded-xl p-4 font-code text-xs sm:text-sm leading-relaxed min-h-[260px] flex-1 resize-y"
          />

          {STDIN_SUPPORTED[compilerLang] && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="compiler-stdin"
                className="text-xs font-semibold px-1"
                style={{ color: 'var(--text-muted)' }}
              >
                Standard Input (stdin)
              </label>
              <textarea
                id="compiler-stdin"
                rows={2}
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Optional program input lines..."
                spellCheck={false}
                className="neu-input w-full rounded-xl px-3.5 py-2.5 font-code text-xs leading-relaxed resize-none"
              />
            </div>
          )}
        </div>

        {/* Right: Execution Output or Sandboxed HTML/CSS Preview */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                {compilerLang === 'htmlcss' ? 'Live Sandbox Preview' : 'Execution Output'}
              </span>
              {result && (
                <span
                  className="text-xs font-code tabular-nums truncate"
                  style={{ color: 'var(--text-muted)' }}
                >
                  · {result.runtime} · {result.durationMs} ms
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {result && compilerLang !== 'htmlcss' && (
                <span
                  className="text-xs font-code font-semibold tabular-nums"
                  style={{
                    color: result.exitCode === 0 ? 'var(--neon-green)' : 'var(--laser-pink)',
                  }}
                >
                  {result.exitCode === 0 ? 'Exit 0 · Passed' : `Exit ${result.exitCode} · Error`}
                </span>
              )}
              {result && compilerLang !== 'htmlcss' && (
                <button
                  type="button"
                  onClick={handleClearOutput}
                  aria-label="Clear execution output"
                  className="neu-keycap rounded-lg px-2 py-1 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {compilerLang === 'htmlcss' ? (
            <div className="neu-inset rounded-xl p-2 min-h-[260px] flex-1 flex">
              <iframe
                title="HTML CSS Live Preview"
                sandbox=""
                srcDoc={htmlPreview}
                className="w-full h-full min-h-[260px] rounded-lg bg-white border-0"
              />
            </div>
          ) : (
            <div
              role="region"
              aria-live="polite"
              aria-label="Compiler console output"
              className="neu-inset rounded-xl p-4 min-h-[260px] flex-1 overflow-auto font-code text-xs sm:text-sm leading-relaxed flex flex-col gap-3"
            >
              {running ? (
                <p style={{ color: 'var(--cyber-cyan)' }}>
                  Compiling and running {activeMeta.label}...
                </p>
              ) : !result ? (
                <p style={{ color: 'var(--text-muted)' }}>
                  Click Run Code or press Ctrl/Cmd+Enter to execute your {activeMeta.label} snippet.
                </p>
              ) : (
                <>
                  {result.stdout && (
                    <pre
                      className="whitespace-pre-wrap break-words m-0"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {result.stdout}
                    </pre>
                  )}

                  {result.stderr && (
                    <div className="flex flex-col gap-1">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: 'var(--laser-pink)' }}
                      >
                        stderr
                      </span>
                      <pre
                        className="whitespace-pre-wrap break-words m-0"
                        style={{ color: 'var(--laser-pink)' }}
                      >
                        {result.stderr}
                      </pre>
                    </div>
                  )}

                  {!result.stdout && !result.stderr && (
                    <p style={{ color: 'var(--text-muted)' }}>
                      Program exited cleanly with no console output.
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
