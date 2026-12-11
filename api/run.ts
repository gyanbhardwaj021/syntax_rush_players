interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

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

  const config = WANDBOX_LANG_MAP[lang];
  if (!config) {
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
  const wandboxCode =
    lang === 'java'
      ? code.replace(/\bpublic\s+(?=(?:class|interface|enum|record)\s+)/g, '')
      : code;
  const judge0Code =
    lang === 'java'
      ? code.replace(/\bpublic\s+(?=(?:class|interface|enum|record)\s+(?!Main\b))/g, '')
      : code;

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

      const data = (await wbRes.json()) as {
        status?: string;
        compiler_error?: string;
        program_output?: string;
        program_error?: string;
      };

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
      lastInfraError = err instanceof Error ? err.message : 'Unable to reach remote compiler sandbox.';
      return null;
    }
  };

  for (const candidate of config.compilers) {
    const result = await tryCompiler(candidate.id, candidate.label);
    if (result) {
      res.status(200).json(result);
      return;
    }
    if (rateLimited) break;
  }

  try {
    const jRes = await fetch(
      'https://ce.judge0.com/submissions?base64_encoded=false&wait=true',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language_id: config.judge0Id,
          source_code: judge0Code,
          stdin,
        }),
        signal: AbortSignal.timeout(14000),
      },
    );
    if (jRes.ok) {
      const data = (await jRes.json()) as {
        stdout?: string | null;
        stderr?: string | null;
        compile_output?: string | null;
        message?: string | null;
        status?: { id?: number; description?: string };
      };
      const statusId = data.status?.id ?? 0;
      const stderrParts = [data.compile_output, data.stderr, data.message]
        .filter(Boolean)
        .map((s) => String(s).trim());
      if (statusId > 3 && stderrParts.length === 0 && data.status?.description) {
        stderrParts.push(data.status.description);
      }
      res.status(200).json({
        stdout: (data.stdout || '').toString(),
        stderr: stderrParts.join('\n').trim(),
        exitCode: statusId === 3 ? 0 : statusId === 5 ? 124 : 1,
        durationMs: Date.now() - startedAt,
        runtime: config.judge0Label,
      });
      return;
    }
  } catch {
    // Continue to dynamic discovery fallback
  }

  if (!rateLimited) {
    try {
      const listRes = await fetch('https://wandbox.org/api/list.json', {
        signal: AbortSignal.timeout(8000),
      });
      if (listRes.ok) {
        const list = (await listRes.json()) as Array<{ name?: string; language?: string }>;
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
          if (result) {
            res.status(200).json(result);
            return;
          }
          if (rateLimited) break;
        }
      }
    } catch {
      // Ignore discovery failure
    }
  }

  res.status(502).json({ error: lastInfraError });
}
