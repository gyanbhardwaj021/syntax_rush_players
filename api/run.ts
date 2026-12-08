interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const WANDBOX_COMPILERS: Record<string, { compiler: string; label: string }> = {
  python: { compiler: 'cpython-head', label: 'Wandbox Python' },
  c: { compiler: 'gcc-head-c', label: 'Wandbox GCC (C)' },
  cpp: { compiler: 'gcc-head', label: 'Wandbox GCC (C++)' },
  java: { compiler: 'openjdk-jdk-22+36', label: 'Wandbox OpenJDK 22' },
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let rawBody: { lang?: string; code?: string; stdin?: string } = {};
  if (typeof req.body === 'string') {
    try {
      rawBody = JSON.parse(req.body || '{}') as { lang?: string; code?: string; stdin?: string };
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  } else if (req.body && typeof req.body === 'object') {
    rawBody = req.body as { lang?: string; code?: string; stdin?: string };
  }

  const lang = typeof rawBody.lang === 'string' ? rawBody.lang : '';
  const code = typeof rawBody.code === 'string' ? rawBody.code : '';
  const stdin = typeof rawBody.stdin === 'string' ? rawBody.stdin : '';

  const target = WANDBOX_COMPILERS[lang];
  if (!target) {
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

    const data = (await wbRes.json()) as {
      status?: string;
      compiler_error?: string;
      program_output?: string;
      program_error?: string;
    };

    const stderr = [data.compiler_error, data.program_error].filter(Boolean).join('\n').trim();
    const stdout = (data.program_output || '').toString();
    const exitCode = Number(data.status ?? (stderr ? 1 : 0));

    res.status(200).json({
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
}
