interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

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

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    res.status(503).json({
      error: 'Groq API key is not configured. Using offline telemetry coach.',
    });
    return;
  }

  let rawBody: CoachRequestBody = {};
  if (typeof req.body === 'string') {
    try {
      rawBody = JSON.parse(req.body || '{}') as CoachRequestBody;
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    rawBody = req.body as CoachRequestBody;
  }

  const mode = rawBody.mode === 'qa' ? 'qa' : 'telemetry';
  const coachLang =
    rawBody.coachLang === 'hinglish' || rawBody.coachLang === 'en' ? rawBody.coachLang : 'both';
  const activeLang =
    typeof rawBody.activeLang === 'string' ? rawBody.activeLang.slice(0, 20) : 'python';
  const avgWpm = Number.isFinite(Number(rawBody.avgWpm)) ? Number(rawBody.avgWpm) : 0;
  const avgAccuracy = Number.isFinite(Number(rawBody.avgAccuracy))
    ? Number(rawBody.avgAccuracy)
    : 100;
  const wpmDelta = Number.isFinite(Number(rawBody.wpmDelta)) ? Number(rawBody.wpmDelta) : 0;
  const topMistakes = Array.isArray(rawBody.topMistakes) ? rawBody.topMistakes.slice(0, 5) : [];
  const runHistory = Array.isArray(rawBody.runHistory) ? rawBody.runHistory.slice(0, 8) : [];
  const question = typeof rawBody.question === 'string' ? rawBody.question.trim().slice(0, 500) : '';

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

    res.status(200).json({ english, hinglish, advice });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Groq request failed.';
    res.status(502).json({ error: message });
  }
}
