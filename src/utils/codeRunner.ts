import type { LanguageId } from '../types/game';

export interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  runtime: string;
}

export const COMPILER_STARTERS: Record<LanguageId, string> = {
  python: `def greet(name):\n  return f"Hello from Python, {name}!"\n\nprint(greet("SYNTAX RUSH"))\nfor i in range(1, 4):\n  print(f"Step {i}: {i * i}")`,
  c: `#include <stdio.h>\n\nint main() {\n  printf("Hello from C!\\n");\n  for (int i = 1; i <= 3; i++) {\n    printf("Step %d: %d\\n", i, i * i);\n  }\n  return 0;\n}`,
  cpp: `#include <iostream>\n#include <vector>\n\nint main() {\n  std::cout << "Hello from C++!\\n";\n  std::vector<int> nums = {1, 2, 3};\n  for (int n : nums) {\n    std::cout << "Item: " << n * n << "\\n";\n  }\n  return 0;\n}`,
  java: `public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n    for (int i = 1; i <= 3; i++) {\n      System.out.println("Step " + i + ": " + (i * i));\n    }\n  }\n}`,
  javascript: `const langs = ["Python", "C", "C++", "Java", "JS"];\nconsole.log("Running in Browser JS Sandbox:");\nlangs.forEach((lang, idx) => {\n  console.log(\`\${idx + 1}. \${lang}\`);\n});`,
  htmlcss: `<style>\n  body {\n    font-family: system-ui, sans-serif;\n    padding: 20px;\n    background: #f8fafc;\n    color: #1e293b;\n  }\n  .card {\n    padding: 16px;\n    border-radius: 12px;\n    background: #ffffff;\n    border: 1px solid #cbd5e1;\n  }\n  .accent { color: #4f46e5; }\n</style>\n<div class="card">\n  <h2 class="accent">SYNTAX RUSH Live Preview</h2>\n  <p>Edit HTML and CSS on the left to preview instantly.</p>\n</div>`,
};

/**
 * Wraps partial typing-level snippets into runnable programs when loaded into Compiler Lab.
 */
export function prepareSnippetForCompiler(lang: LanguageId, snippet: string): string {
  const trimmed = snippet.trim();
  if (!trimmed) return COMPILER_STARTERS[lang];

  if (lang === 'c') {
    if (/\bmain\s*\(/.test(trimmed)) return trimmed;
    const hasInclude = trimmed.includes('#include');
    const header = hasInclude ? '' : '#include <stdio.h>\n#include <string.h>\n\n';
    const body = trimmed
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    return `${header}int main() {\n${body}\n  return 0;\n}`;
  }

  if (lang === 'cpp') {
    if (/\bmain\s*\(/.test(trimmed)) return trimmed;
    const hasInclude = trimmed.includes('#include');
    const header = hasInclude ? '' : '#include <iostream>\n#include <string>\n#include <vector>\n\n';
    const body = trimmed
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    return `${header}int main() {\n${body}\n  return 0;\n}`;
  }

  if (lang === 'java') {
    if (/\bmain\s*\(/.test(trimmed) || /\bclass\s+/.test(trimmed)) {
      return trimmed;
    }
    const body = trimmed
      .split('\n')
      .map((line) => `    ${line}`)
      .join('\n');
    return `import java.util.*;\n\npublic class Main {\n  public static void main(String[] args) {\n${body}\n  }\n}`;
  }

  return trimmed;
}

function runJavascriptInWorker(code: string): Promise<RunResult> {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const workerSource = `
      self.onmessage = function(e) {
        const logs = [];
        const errs = [];
        const fmt = (args) => args.map((a) => {
          if (typeof a === 'string') return a;
          try { return JSON.stringify(a); } catch { return String(a); }
        }).join(' ');
        const console = {
          log: (...args) => logs.push(fmt(args)),
          info: (...args) => logs.push(fmt(args)),
          warn: (...args) => errs.push(fmt(args)),
          error: (...args) => errs.push(fmt(args)),
        };
        try {
          const fn = new Function('console', e.data);
          const result = fn(console);
          if (result !== undefined) {
            logs.push(typeof result === 'string' ? result : JSON.stringify(result));
          }
          self.postMessage({ stdout: logs.join('\\n'), stderr: errs.join('\\n'), exitCode: errs.length ? 1 : 0 });
        } catch (err) {
          errs.push(err && err.stack ? String(err.stack).split('\\n')[0] : String(err));
          self.postMessage({ stdout: logs.join('\\n'), stderr: errs.join('\\n'), exitCode: 1 });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: 'Execution timed out after 3000 ms (possible infinite loop).',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker',
      });
    }, 3000);

    worker.onmessage = (ev: MessageEvent<{ stdout: string; stderr: string; exitCode: number }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: ev.data.stdout,
        stderr: ev.data.stderr,
        exitCode: ev.data.exitCode,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker',
      });
    };

    worker.onerror = (ev) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        stdout: '',
        stderr: ev.message || 'JavaScript execution error.',
        exitCode: 1,
        durationMs: Date.now() - startedAt,
        runtime: 'Browser JS Worker',
      });
    };

    worker.postMessage(code);
  });
}

export async function executeCode(
  lang: LanguageId,
  code: string,
  stdin: string,
): Promise<RunResult> {
  if (lang === 'htmlcss') {
    return {
      stdout: 'Rendered live HTML/CSS preview.',
      stderr: '',
      exitCode: 0,
      durationMs: 1,
      runtime: 'Sandboxed HTML/CSS Frame',
    };
  }

  if (lang === 'javascript') {
    return runJavascriptInWorker(code);
  }

  const res = await fetch('/api/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lang, code, stdin }),
  });

  const rawText = await res.text();
  let payload: (Partial<RunResult> & { error?: string }) | null = null;
  if (rawText) {
    try {
      payload = JSON.parse(rawText) as Partial<RunResult> & { error?: string };
    } catch {
      payload = null;
    }
  }

  if (!res.ok || !payload) {
    return {
      stdout: '',
      stderr:
        payload?.error ||
        (rawText.trim().startsWith('<')
          ? `Compiler API returned HTML instead of JSON (HTTP ${res.status}). Ensure the backend server or Vercel /api/run function is active.`
          : `Compiler failed with status ${res.status}.`),
      exitCode: 1,
      durationMs: 0,
      runtime: 'Compiler Service',
    };
  }

  return {
    stdout: payload.stdout || '',
    stderr: payload.stderr || '',
    exitCode: typeof payload.exitCode === 'number' ? payload.exitCode : 0,
    durationMs: typeof payload.durationMs === 'number' ? payload.durationMs : 0,
    runtime: payload.runtime || 'Compiler Sandbox',
  };
}
