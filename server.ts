import 'dotenv/config';
import { execFile } from 'child_process';
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_URL = 'https://api.groq.com/openai/v1/models';
const PREFERRED_GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
  'gemma2-9b-it',
  'mixtral-8x7b-32768',
  'llama3-70b-8192',
  'llama3-8b-8192',
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b',
  'qwen/qwen3-32b',
];

interface CoachRequestBody {
  mode?: 'telemetry' | 'qa';
  coachLang?: 'both' | 'en' | 'hinglish';
  activeLang?: string;
  avgWpm?: number;
  avgAccuracy?: number;
  wpmDelta?: number;
  topMistakes?: Array<{ key: string; count: number }>;
  runHistory?: Array<{
    mode?: string;
    title?: string;
    wpm?: number;
    acc?: number;
    errors?: number;
    streak?: number;
  }>;
  question?: string;
}

function parseCoachJson(rawText: string): { english: string; hinglish: string } {
  const withoutThink = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const cleaned = withoutThink
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const tryParse = (candidate: string) => {
    const parsed = JSON.parse(candidate) as { english?: unknown; hinglish?: unknown };
    return {
      english: typeof parsed.english === 'string' ? parsed.english.trim() : '',
      hinglish: typeof parsed.hinglish === 'string' ? parsed.hinglish.trim() : '',
    };
  };

  try {
    return tryParse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return tryParse(cleaned.slice(start, end + 1));
      } catch {
        // Fall through to partial JSON field extraction
      }
    }

    const extractJsonField = (key: string) => {
      const m = cleaned.match(new RegExp(`"${key}"\\s*:\\s*"((?:\\\\.|[^"\\\\])*)`, 's'));
      if (!m) return '';
      try {
        return JSON.parse(`"${m[1]}"`) as string;
      } catch {
        return m[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim();
      }
    };

    const extractedEn = extractJsonField('english');
    const extractedHi = extractJsonField('hinglish');
    if (extractedEn || extractedHi) {
      return {
        english: extractedEn || extractedHi,
        hinglish: extractedHi || extractedEn,
      };
    }

    const hinglishSplit = cleaned.split(/\bHinglish\s*:/i);
    if (hinglishSplit.length >= 2) {
      return {
        english: hinglishSplit[0].replace(/^English\s*:/i, '').trim(),
        hinglish: hinglishSplit.slice(1).join('Hinglish:').trim(),
      };
    }
    return { english: cleaned, hinglish: cleaned };
  }
}

async function safeJsonResponse<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function callGroqChat(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  useJsonFormat = true,
) {
  const bodyPayload: Record<string, unknown> = {
    model,
    temperature: 0.4,
    max_tokens: 2048,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  };
  if (useJsonFormat) {
    bodyPayload.response_format = { type: 'json_object' };
  }

  const res = await fetch(GROQ_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(bodyPayload),
    signal: AbortSignal.timeout(20000),
  });

  const payload = await safeJsonResponse<{
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string; code?: string };
  }>(res);

  return { res, payload };
}

async function pickAvailableGroqModel(apiKey: string, excludeModel: string): Promise<string | null> {
  try {
    const modelsRes = await fetch(GROQ_MODELS_URL, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!modelsRes.ok) return null;
    const data = await safeJsonResponse<{ data?: Array<{ id?: string; active?: boolean }> }>(
      modelsRes,
    );
    const ids = (data?.data || [])
      .filter((m) => m.id && m.active !== false)
      .map((m) => m.id as string)
      .filter(
        (id) =>
          id !== excludeModel &&
          !/whisper|tts|guard|safeguard|orpheus|playai/i.test(id),
      );
    if (ids.length === 0) return null;

    for (const preferred of PREFERRED_GROQ_MODELS) {
      if (ids.includes(preferred)) return preferred;
    }
    return ids[0];
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/config', (_req, res) => {
    const supabaseUrl = (
      process.env.VITE_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      ''
    ).trim();
    const supabaseAnonKey = (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
    ).trim();

    res.json({ supabaseUrl, supabaseAnonKey });
  });

  app.post('/api/coach', async (req, res) => {
    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: 'Groq API key is not configured in Settings > Secrets. Using offline telemetry coach.',
      });
      return;
    }

    const body = (req.body || {}) as CoachRequestBody;
    const mode = body.mode === 'qa' ? 'qa' : 'telemetry';
    const coachLang =
      body.coachLang === 'hinglish' || body.coachLang === 'en' ? body.coachLang : 'both';
    const activeLang = typeof body.activeLang === 'string' ? body.activeLang.slice(0, 20) : 'python';
    const avgWpm = Number.isFinite(Number(body.avgWpm)) ? Number(body.avgWpm) : 0;
    const avgAccuracy = Number.isFinite(Number(body.avgAccuracy)) ? Number(body.avgAccuracy) : 100;
    const wpmDelta = Number.isFinite(Number(body.wpmDelta)) ? Number(body.wpmDelta) : 0;
    const topMistakes = Array.isArray(body.topMistakes) ? body.topMistakes.slice(0, 5) : [];
    const runHistory = Array.isArray(body.runHistory) ? body.runHistory.slice(0, 8) : [];
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 500) : '';

    if (mode === 'qa' && !question) {
      res.status(400).json({ error: 'Please enter a coaching question or pick a preset.' });
      return;
    }

    try {
      const telemetryContext = JSON.stringify({
        activeLanguage: activeLang,
        avgWpm,
        avgAccuracy,
        wpmDelta,
        topMistakes,
        recentRuns: runHistory.map((r) => ({
          mode: r.mode,
          title: r.title,
          wpm: r.wpm,
          acc: r.acc,
          errors: r.errors,
          streak: r.streak,
        })),
      });

      const systemPrompt =
        'You are the SYNTAX RUSH AI Coding & Typing Coach for beginner programmers. Always return valid JSON with two string fields: "english" and "hinglish". Use clean markdown structure inside each value: short bullet points (- ), numbered steps (1. ), **bold** key terms, and `inline code` or short fenced code blocks where helpful. Never invent stats not present in telemetry.';

      const userPrompt =
        mode === 'qa'
          ? `Student telemetry: ${telemetryContext}\n\nStudent question: ${question}\n\nAnswer the student's question clearly and practically for someone learning ${activeLang} and syntax typing speed. Structure each answer cleanly with short points and code examples where helpful. Provide the complete answer in BOTH clear English and natural Hinglish (Hindi in Roman script mixed with English coding terms). Keep each language concise (under 150 words). Respond strictly as a JSON object with string keys "english" and "hinglish".`
          : `Student telemetry: ${telemetryContext}\n\nGive a crisp 3-bullet coaching plan using "- " bullets covering: (1) **Weak Keys**, (2) **Speed vs Accuracy**, and (3) **Next Micro-Drill**. Keep each language version under 95 words. Respond strictly as a JSON object with string keys "english" and "hinglish".`;

      const initialModel = process.env.GROQ_MODEL?.trim() || PREFERRED_GROQ_MODELS[0];
      let activeModel = initialModel;
      let attempt = await callGroqChat(apiKey, activeModel, systemPrompt, userPrompt, true);

      if (!attempt.res.ok) {
        const errMsg = attempt.payload?.error?.message || '';
        const isModelUnavailable =
          attempt.res.status === 404 ||
          attempt.payload?.error?.code === 'model_not_found' ||
          /does not exist|not have access|model_not_found/i.test(errMsg);

        if (isModelUnavailable) {
          const fallbackModel = await pickAvailableGroqModel(apiKey, initialModel);
          if (fallbackModel) {
            activeModel = fallbackModel;
            attempt = await callGroqChat(apiKey, activeModel, systemPrompt, userPrompt, true);
          }
        }
      }

      if (!attempt.res.ok) {
        const errMsg = attempt.payload?.error?.message || '';
        const isJsonModeErr =
          attempt.payload?.error?.code === 'json_validate_failed' ||
          /failed to generate json|json_validate_failed|response_format/i.test(errMsg);
        if (isJsonModeErr) {
          attempt = await callGroqChat(apiKey, activeModel, systemPrompt, userPrompt, false);
        }
      }

      if (!attempt.res.ok) {
        const errMsg =
          attempt.payload?.error?.message || `Groq API returned HTTP ${attempt.res.status}.`;
        res.status(502).json({ error: errMsg });
        return;
      }

      const rawText = attempt.payload?.choices?.[0]?.message?.content?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from Groq Coach.' });
        return;
      }

      const { english, hinglish } = parseCoachJson(rawText);
      if (!english && !hinglish) {
        res.status(502).json({ error: 'Incomplete response from Groq Coach.' });
        return;
      }

      const advice =
        coachLang === 'hinglish'
          ? hinglish || english
          : coachLang === 'en'
            ? english || hinglish
            : `${english}\n\nHinglish:\n${hinglish}`;

      res.json({ english, hinglish, advice });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Groq request failed.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/run', async (req, res) => {
    const body = (req.body || {}) as {
      lang?: string;
      code?: string;
      stdin?: string;
    };

    const lang = typeof body.lang === 'string' ? body.lang : '';
    const code = typeof body.code === 'string' ? body.code : '';
    const stdin = typeof body.stdin === 'string' ? body.stdin : '';

    if (!['python', 'c', 'cpp', 'java'].includes(lang)) {
      res.status(400).json({ error: 'Unsupported compiler language.' });
      return;
    }
    if (!code.trim()) {
      res.status(400).json({ error: 'Code editor is empty.' });
      return;
    }
    if (code.length > 16384 || stdin.length > 4096) {
      res.status(413).json({ error: 'Code or input exceeds maximum allowed size.' });
      return;
    }

    const startedAt = Date.now();

    if (lang === 'python' || lang === 'c' || lang === 'cpp') {
      let tempDir = '';
      try {
        tempDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'sr-compile-'));

        if (lang === 'python') {
          const filePath = path.join(tempDir, 'main.py');
          await fs.promises.writeFile(filePath, code, 'utf8');

          const runChild = await new Promise<{
            stdout: string;
            stderr: string;
            exitCode: number;
          }>((resolve, reject) => {
            const child = execFile(
              'python3',
              ['-I', filePath],
              { cwd: tempDir, timeout: 4000, maxBuffer: 65536 },
              (err, stdout, stderr) => {
                if (err && (err as NodeJS.ErrnoException).code === 'ENOENT') {
                  reject(err);
                  return;
                }
                const exitCode =
                  err && typeof (err as { code?: unknown }).code === 'number'
                    ? ((err as { code: number }).code ?? 1)
                    : err
                      ? 1
                      : 0;
                resolve({
                  stdout: stdout || '',
                  stderr: stderr || (err && !stderr ? err.message : ''),
                  exitCode,
                });
              },
            );
            if (stdin) {
              child.stdin?.write(stdin);
            }
            child.stdin?.end();
          });

          res.json({
            stdout: runChild.stdout,
            stderr: runChild.stderr,
            exitCode: runChild.exitCode,
            durationMs: Date.now() - startedAt,
            runtime: 'Local Python 3',
          });
          return;
        }

        const isCpp = lang === 'cpp';
        const srcFile = path.join(tempDir, isCpp ? 'main.cpp' : 'main.c');
        const binFile = path.join(tempDir, 'main_bin');
        await fs.promises.writeFile(srcFile, code, 'utf8');

        const compilerBin = isCpp ? 'g++' : 'gcc';
        const compilerArgs = isCpp
          ? ['-std=c++17', '-O1', srcFile, '-o', binFile]
          : ['-std=c11', '-O1', srcFile, '-o', binFile];

        try {
          await execFileAsync(compilerBin, compilerArgs, {
            cwd: tempDir,
            timeout: 6000,
            maxBuffer: 65536,
          });
        } catch (compileErr) {
          const errObj = compileErr as NodeJS.ErrnoException & { stderr?: string };
          if (errObj.code === 'ENOENT') {
            throw compileErr;
          }
          res.json({
            stdout: '',
            stderr: errObj.stderr || errObj.message || 'Compilation failed.',
            exitCode: 1,
            durationMs: Date.now() - startedAt,
            runtime: isCpp ? 'Local G++' : 'Local GCC',
          });
          return;
        }

        const runBin = await new Promise<{
          stdout: string;
          stderr: string;
          exitCode: number;
        }>((resolve) => {
          const child = execFile(
            binFile,
            [],
            { cwd: tempDir, timeout: 4000, maxBuffer: 65536 },
            (err, stdout, stderr) => {
              const exitCode =
                err && typeof (err as { code?: unknown }).code === 'number'
                  ? ((err as { code: number }).code ?? 1)
                  : err
                    ? 1
                    : 0;
              resolve({
                stdout: stdout || '',
                stderr: stderr || (err && !stderr ? err.message : ''),
                exitCode,
              });
            },
          );
          if (stdin) {
            child.stdin?.write(stdin);
          }
          child.stdin?.end();
        });

        res.json({
          stdout: runBin.stdout,
          stderr: runBin.stderr,
          exitCode: runBin.exitCode,
          durationMs: Date.now() - startedAt,
          runtime: isCpp ? 'Local G++' : 'Local GCC',
        });
        return;
      } catch (localErr) {
        if ((localErr as NodeJS.ErrnoException).code !== 'ENOENT') {
          res.status(500).json({
            error: localErr instanceof Error ? localErr.message : 'Local execution failed.',
          });
          return;
        }
      } finally {
        if (tempDir) {
          void fs.promises.rm(tempDir, { recursive: true, force: true }).catch(() => {});
        }
      }
    }

    const wandboxCompilers: Record<string, { compiler: string; label: string }> = {
      python: { compiler: 'cpython-head', label: 'Wandbox Python' },
      c: { compiler: 'gcc-head-c', label: 'Wandbox GCC (C)' },
      cpp: { compiler: 'gcc-head', label: 'Wandbox GCC (C++)' },
      java: { compiler: 'openjdk-jdk-22+36', label: 'Wandbox OpenJDK 22' },
    };

    const target = wandboxCompilers[lang];
    const preparedCode =
      lang === 'java' ? code.replace(/\bpublic\s+class\s+/g, 'class ') : code;

    try {
      const wbRes = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          compiler: target.compiler,
          code: preparedCode,
          stdin,
        }),
        signal: AbortSignal.timeout(30000),
      });

      if (!wbRes.ok) {
        res.status(502).json({ error: `Compiler sandbox returned HTTP ${wbRes.status}.` });
        return;
      }

      const data = await safeJsonResponse<{
        status?: string;
        compiler_error?: string;
        program_output?: string;
        program_error?: string;
      }>(wbRes);

      if (!data) {
        res.status(502).json({ error: 'Compiler sandbox returned a non-JSON response.' });
        return;
      }

      const stderr = [data.compiler_error, data.program_error].filter(Boolean).join('\n').trim();
      const stdout = (data.program_output || '').toString();
      const exitCode = Number(data.status ?? (stderr ? 1 : 0));

      res.json({
        stdout,
        stderr,
        exitCode: Number.isFinite(exitCode) ? exitCode : 0,
        durationMs: Date.now() - startedAt,
        runtime: target.label,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to reach remote compiler sandbox.',
      });
    }
  });

  // Never let unknown /api/* requests fall through to HTML SPA routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SYNTAX RUSH server listening on http://localhost:${PORT}`);
  });
}

void startServer();
