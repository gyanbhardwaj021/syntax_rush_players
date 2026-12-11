import 'dotenv/config';
import { execFile } from 'child_process';
import crypto from 'node:crypto';
import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { promisify } from 'util';
import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  createPkceChallenge,
  deleteSessionData,
  getRedirectUri,
  getSessionData,
  hashPasswordScrypt,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  saveSessionData,
  verifyPasswordScrypt,
  type OAuthProviderId,
  type OAuthUserProfile,
} from './server/oauthHelpers.ts';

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
  // Trust Nginx reverse proxy TLS termination so Secure + SameSite=None cookies work inside preview iframe
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  const BASE_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    path: '/',
  };

  const STATE_COOKIE_BASE = {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    path: '/auth/callback',
  };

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

  // Server-side scrypt password hashing & verification
  app.post('/api/auth/password/hash', async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 4 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 4 and 128 characters.' });
      return;
    }
    try {
      const hash = await hashPasswordScrypt(password);
      res.json({ hash });
    } catch {
      res.status(500).json({ error: 'Password hashing failed.' });
    }
  });

  app.post('/api/auth/password/verify', async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const hash = typeof req.body?.hash === 'string' ? req.body.hash : '';
    if (!password || !hash) {
      res.status(400).json({ valid: false });
      return;
    }
    try {
      const valid = await verifyPasswordScrypt(password, hash);
      res.json({ valid });
    } catch {
      res.status(500).json({ valid: false });
    }
  });

  // OAuth 2.0 URL generator (Google & GitHub)
  app.get('/api/auth/url', (req, res) => {
    const rawProvider = typeof req.query['provider'] === 'string' ? req.query['provider'] : '';
    if (rawProvider !== 'google' && rawProvider !== 'github') {
      res.status(400).json({ error: 'Unsupported OAuth provider.' });
      return;
    }
    const provider: OAuthProviderId = rawProvider;
    const redirectUri = getRedirectUri('/auth/callback');

    if (provider === 'google') {
      const clientId = (process.env['GOOGLE_CLIENT_ID'] || '').trim();
      const clientSecret = (process.env['GOOGLE_CLIENT_SECRET'] || '').trim();
      if (!clientId || !clientSecret) {
        res.status(500).json({
          error: 'Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Settings > Secrets.',
        });
        return;
      }

      const { state, nonce, codeVerifier } = createOAuthState('google', true);
      res.cookie(STATE_COOKIE_NAME, nonce, {
        ...STATE_COOKIE_BASE,
        maxAge: 10 * 60 * 1000,
      });

      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        code_challenge: createPkceChallenge(codeVerifier || ''),
        code_challenge_method: 'S256',
        prompt: 'select_account',
      });
      res.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}` });
      return;
    }

    const clientId = (process.env['GITHUB_CLIENT_ID'] || '').trim();
    const clientSecret = (process.env['GITHUB_CLIENT_SECRET'] || '').trim();
    if (!clientId || !clientSecret) {
      res.status(500).json({
        error: 'GitHub OAuth is not configured yet. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Settings > Secrets.',
      });
      return;
    }

    const { state, nonce } = createOAuthState('github', false);
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: 10 * 60 * 1000,
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'read:user user:email',
      state,
    });
    res.json({ url: `https://github.com/login/oauth/authorize?${params.toString()}` });
  });

  // OAuth 2.0 callback handler (registered both with and without trailing slash)
  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

    const pending = consumeOAuthState(state, stateNonce);
    if (error || !code || !pending) {
      res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(false, error || 'Invalid or expired OAuth state'));
      return;
    }

    try {
      const redirectUri = getRedirectUri('/auth/callback');
      let accessToken = '';
      let profile: OAuthUserProfile;

      if (pending.provider === 'google') {
        const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: (process.env['GOOGLE_CLIENT_ID'] || '').trim(),
            client_secret: (process.env['GOOGLE_CLIENT_SECRET'] || '').trim(),
            code,
            redirect_uri: redirectUri,
            code_verifier: pending.codeVerifier || '',
          }),
          signal: AbortSignal.timeout(12000),
        });

        const tokenData = await safeJsonResponse<{
          access_token?: string;
          error?: string;
          error_description?: string;
        }>(tokenResp);

        if (!tokenResp.ok || !tokenData?.access_token) {
          throw new Error(tokenData?.error_description || tokenData?.error || 'Google token exchange failed');
        }

        accessToken = tokenData.access_token;
        const userResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` },
          signal: AbortSignal.timeout(10000),
        });
        const userData = await safeJsonResponse<{
          sub?: string;
          name?: string;
          email?: string;
        }>(userResp);

        if (!userResp.ok || !userData?.sub) {
          throw new Error('Failed to fetch Google user profile');
        }

        const fallbackName = userData.email ? userData.email.split('@')[0] : 'GoogleCoder';
        profile = {
          provider: 'google',
          providerId: String(userData.sub),
          callsign: (userData.name || fallbackName).trim().replace(/\s+/g, ' ').slice(0, 24),
          email: (userData.email || '').trim(),
        };
      } else {
        const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: (process.env['GITHUB_CLIENT_ID'] || '').trim(),
            client_secret: (process.env['GITHUB_CLIENT_SECRET'] || '').trim(),
            code,
            redirect_uri: redirectUri,
          }),
          signal: AbortSignal.timeout(12000),
        });

        const tokenData = await safeJsonResponse<{
          access_token?: string;
          error?: string;
          error_description?: string;
        }>(tokenResp);

        if (!tokenResp.ok || !tokenData?.access_token) {
          throw new Error(tokenData?.error_description || tokenData?.error || 'GitHub token exchange failed');
        }

        accessToken = tokenData.access_token;
        const userResp = await fetch('https://api.github.com/user', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'SYNTAX-RUSH',
          },
          signal: AbortSignal.timeout(10000),
        });
        const userData = await safeJsonResponse<{
          id?: number;
          login?: string;
          name?: string;
          email?: string | null;
        }>(userResp);

        if (!userResp.ok || !userData?.id) {
          throw new Error('Failed to fetch GitHub user profile');
        }

        let resolvedEmail = (userData.email || '').trim();
        if (!resolvedEmail) {
          const emailResp = await fetch('https://api.github.com/user/emails', {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: 'application/vnd.github+json',
              'User-Agent': 'SYNTAX-RUSH',
            },
            signal: AbortSignal.timeout(8000),
          }).catch(() => null);

          if (emailResp?.ok) {
            const emails = await safeJsonResponse<Array<{ email: string; primary: boolean }>>(emailResp);
            const primary = emails?.find((e) => e.primary) ?? emails?.[0];
            if (primary?.email) resolvedEmail = primary.email;
          }
        }

        profile = {
          provider: 'github',
          providerId: String(userData.id),
          callsign: (userData.login || userData.name || 'GitHubCoder').trim().replace(/\s+/g, ' ').slice(0, 24),
          email: resolvedEmail,
        };
      }

      const sessionId = crypto.randomBytes(32).toString('hex');
      saveSessionData(sessionId, accessToken, profile);
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.type('html').send(renderOAuthCallbackHtml(true));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Token exchange failed';
      res.status(500).type('html').send(renderOAuthCallbackHtml(false, msg));
    }
  });

  app.get('/api/auth/status', (req, res) => {
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const session = getSessionData(sid);
    res.json({
      connected: Boolean(session),
      user: session?.user ?? null,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      res.status(403).json({ error: 'Forbidden origin' });
      return;
    }
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    deleteSessionData(sid);
    res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
    res.json({ ok: true });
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

  const isSandboxInfraError = (text: string) =>
    /catatonit|failed to exec pid1|unknown compiler|compiler .* not found|oci runtime error|crun:|resource temporarily unavailable|unable to start|fork:\s*retry/i.test(
      text,
    );

  const WANDBOX_LANG_MAP: Record<
    string,
    { languageName: string; judge0Id: number; judge0Label: string; compilers: Array<{ id: string; label: string }> }
  > = {
    python: {
      languageName: 'Python',
      judge0Id: 100,
      judge0Label: 'Judge0 Python 3.12 (main.py)',
      compilers: [
        { id: 'cpython-3.13.18', label: 'Wandbox Python 3.13' },
        { id: 'cpython-3.12.16', label: 'Wandbox Python 3.12' },
        { id: 'cpython-3.14.10', label: 'Wandbox Python 3.14' },
        { id: 'cpython-3.11.18', label: 'Wandbox Python 3.11' },
      ],
    },
    c: {
      languageName: 'C',
      judge0Id: 103,
      judge0Label: 'Judge0 GCC 14 (main.c)',
      compilers: [
        { id: 'gcc-13.2.0-c', label: 'Wandbox GCC 13 (C)' },
        { id: 'gcc-12.3.0-c', label: 'Wandbox GCC 12 (C)' },
        { id: 'clang-17.0.1-c', label: 'Wandbox Clang 17 (C)' },
      ],
    },
    cpp: {
      languageName: 'C++',
      judge0Id: 105,
      judge0Label: 'Judge0 GCC 14 (main.cpp)',
      compilers: [
        { id: 'gcc-13.2.0', label: 'Wandbox GCC 13 (C++)' },
        { id: 'gcc-12.3.0', label: 'Wandbox GCC 12 (C++)' },
        { id: 'clang-17.0.1', label: 'Wandbox Clang 17 (C++)' },
      ],
    },
    java: {
      languageName: 'Java',
      judge0Id: 91,
      judge0Label: 'Judge0 OpenJDK 17 (Main.java)',
      compilers: [
        { id: 'openjdk-jdk-21+35', label: 'Wandbox OpenJDK 21' },
        { id: 'openjdk-jdk-22+36', label: 'Wandbox OpenJDK 22' },
      ],
    },
  };

  async function runOnJudge0(
    lang: string,
    preparedCode: string,
    stdin: string,
    startedAt: number,
  ) {
    const config = WANDBOX_LANG_MAP[lang];
    try {
      const jRes = await fetch(
        'https://ce.judge0.com/submissions?base64_encoded=false&wait=true',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language_id: config.judge0Id,
            source_code: preparedCode,
            stdin,
          }),
          signal: AbortSignal.timeout(14000),
        },
      );
      if (!jRes.ok) return null;

      const data = await safeJsonResponse<{
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        message?: string | null;
        status?: { id?: number; description?: string };
      }>(jRes);
      if (!data) return null;

      const statusId = data.status?.id ?? 0;
      const stderrParts = [data.compile_output, data.stderr, data.message]
        .filter(Boolean)
        .map((s) => String(s).trim());
      if (statusId > 3 && stderrParts.length === 0 && data.status?.description) {
        stderrParts.push(data.status.description);
      }

      const stderr = stderrParts.join('\n').trim();
      const stdout = (data.stdout || '').toString();
      const exitCode = statusId === 3 ? 0 : statusId === 5 ? 124 : 1;

      return {
        stdout,
        stderr,
        exitCode,
        durationMs: Date.now() - startedAt,
        runtime: config.judge0Label,
      };
    } catch {
      return null;
    }
  }

  async function runOnWandbox(
    lang: string,
    code: string,
    stdin: string,
    startedAt: number,
  ) {
    const config = WANDBOX_LANG_MAP[lang];
    const wandboxCode =
      lang === 'java'
        ? code.replace(/\bpublic\s+(?=(?:class|interface|enum|record)\s+)/g, '')
        : code;
    const judge0Code =
      lang === 'java'
        ? code.replace(/\bpublic\s+(?=(?:class|interface|enum|record)\s+(?!Main\b))/g, '')
        : code;

    const candidates = [...config.compilers];
    const tried = new Set<string>();
    let lastInfraError = 'Unable to reach remote compiler sandbox.';
    let rateLimited = false;

    const tryCompiler = async (compilerId: string, label: string, allowRateRetry = true) => {
      tried.add(compilerId);
      try {
        const wbRes = await fetch('https://wandbox.org/api/compile.json', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            compiler: compilerId,
            code: wandboxCode,
            stdin,
          }),
          signal: AbortSignal.timeout(12000),
        });

        if (wbRes.status === 429) {
          if (allowRateRetry) {
            await new Promise((r) => setTimeout(r, 1200));
            return tryCompiler(compilerId, label, false);
          }
          rateLimited = true;
          lastInfraError = 'Remote compiler sandbox is temporarily busy (rate limit). Please retry in a few seconds.';
          return null;
        }

        if (!wbRes.ok) {
          lastInfraError = `Compiler sandbox returned HTTP ${wbRes.status}.`;
          return null;
        }

        const data = await safeJsonResponse<{
          status?: string;
          compiler_error?: string;
          program_output?: string;
          program_error?: string;
        }>(wbRes);

        if (!data) {
          lastInfraError = 'Compiler sandbox returned a non-JSON response.';
          return null;
        }

        const stderr = [data.compiler_error, data.program_error].filter(Boolean).join('\n').trim();
        if (stderr && isSandboxInfraError(stderr)) {
          lastInfraError = stderr;
          return null;
        }

        const stdout = (data.program_output || '').toString();
        const exitCode = Number(data.status ?? (stderr ? 1 : 0));

        return {
          stdout,
          stderr,
          exitCode: Number.isFinite(exitCode) ? exitCode : 0,
          durationMs: Date.now() - startedAt,
          runtime: label,
        };
      } catch (err) {
        lastInfraError = err instanceof Error ? err.message : 'Remote compiler request failed.';
        return null;
      }
    };

    for (const candidate of candidates) {
      const result = await tryCompiler(candidate.id, candidate.label);
      if (result) return { ok: true as const, result };
      if (rateLimited) break;
    }

    // Fallback to Judge0 CE if Wandbox is rate-limited or hits container startup errors
    const judge0Result = await runOnJudge0(lang, judge0Code, stdin, startedAt);
    if (judge0Result) return { ok: true as const, result: judge0Result };

    // Dynamic fallback via Wandbox list.json in case pinned compiler IDs rotated
    if (!rateLimited) {
      try {
        const listRes = await fetch('https://wandbox.org/api/list.json', {
          signal: AbortSignal.timeout(8000),
        });
        if (listRes.ok) {
          const list = await safeJsonResponse<Array<{ name?: string; language?: string }>>(listRes);
          const dynamicIds = (list || [])
            .filter(
              (item) =>
                item.language === config.languageName &&
                item.name &&
                !tried.has(item.name) &&
                !/head/i.test(item.name) &&
                !/2\.7/i.test(item.name),
            )
            .map((item) => item.name as string)
            .slice(0, 3);

          for (const id of dynamicIds) {
            const result = await tryCompiler(id, `Wandbox (${id})`);
            if (result) return { ok: true as const, result };
            if (rateLimited) break;
          }
        }
      } catch {
        // Ignore discovery errors and return last infra error below
      }
    }

    return { ok: false as const, error: lastInfraError };
  }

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
          runtime: 'Local Python 3 (main.py)',
        });
        return;
      }

      if (lang === 'c' || lang === 'cpp') {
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
            runtime: isCpp ? 'Local G++ (main.cpp)' : 'Local GCC (main.c)',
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
          runtime: isCpp ? 'Local G++ (main.cpp)' : 'Local GCC (main.c)',
        });
        return;
      }

      if (lang === 'java') {
        const javaFile = path.join(tempDir, 'Main.java');
        const localJavaCode = code.replace(
          /\bpublic\s+(?=(?:class|interface|enum|record)\s+(?!Main\b))/g,
          '',
        );
        await fs.promises.writeFile(javaFile, localJavaCode, 'utf8');

        try {
          await execFileAsync('javac', [javaFile], {
            cwd: tempDir,
            timeout: 8000,
            maxBuffer: 65536,
          });
        } catch (compileErr) {
          const errObj = compileErr as NodeJS.ErrnoException & { stderr?: string };
          if (errObj.code === 'ENOENT') {
            throw compileErr;
          }
          res.json({
            stdout: '',
            stderr: errObj.stderr || errObj.message || 'Java compilation failed.',
            exitCode: 1,
            durationMs: Date.now() - startedAt,
            runtime: 'Local OpenJDK (Main.java)',
          });
          return;
        }

        const runJava = await new Promise<{
          stdout: string;
          stderr: string;
          exitCode: number;
        }>((resolve, reject) => {
          const child = execFile(
            'java',
            ['-cp', tempDir, 'Main'],
            { cwd: tempDir, timeout: 5000, maxBuffer: 65536 },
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
          stdout: runJava.stdout,
          stderr: runJava.stderr,
          exitCode: runJava.exitCode,
          durationMs: Date.now() - startedAt,
          runtime: 'Local OpenJDK (Main.java)',
        });
        return;
      }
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

    const remote = await runOnWandbox(lang, code, stdin, startedAt);
    if (remote.ok) {
      res.json(remote.result);
      return;
    }
    res.status(502).json({ error: remote.error });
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
