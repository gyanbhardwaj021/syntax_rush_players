import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

type TextBlock =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'code'; lang: string; code: string };

function parseCoachBlocks(source: string): TextBlock[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: TextBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      const nonEmptyIndents = codeLines
        .filter((l) => l.trim().length > 0)
        .map((l) => l.match(/^\s*/)?.[0].length ?? 0);
      const minIndent = nonEmptyIndents.length > 0 ? Math.min(...nonEmptyIndents) : 0;
      const normalizedCode = codeLines
        .map((l) => (minIndent > 0 ? l.slice(minIndent) : l))
        .join('\n')
        .trimEnd();
      blocks.push({ kind: 'code', lang, code: normalizedCode });
      continue;
    }

    // Markdown heading (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        kind: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      i += 1;
      continue;
    }

    // Unordered list (- item, * item, • item)
    if (/^([-*•])\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = current.match(/^([-*•])\s+(.+)$/);
        if (!match) break;
        items.push(match[2].trim());
        i += 1;
      }
      blocks.push({ kind: 'ul', items });
      continue;
    }

    // Ordered list (1. item, 2) item)
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length) {
        const current = lines[i].trim();
        const match = current.match(/^\d+[.)]\s+(.+)$/);
        if (!match) break;
        items.push(match[1].trim());
        i += 1;
      }
      blocks.push({ kind: 'ol', items });
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = lines[i].trim();
      if (
        !current ||
        current.startsWith('```') ||
        /^#{1,3}\s+/.test(current) ||
        /^([-*•])\s+/.test(current) ||
        /^\d+[.)]\s+/.test(current)
      ) {
        break;
      }
      paraLines.push(current);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: 'paragraph', text: paraLines.join(' ') });
    }
  }

  return blocks;
}

function renderInlineTokens(text: string): React.ReactNode[] {
  const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={keyIdx++}
          className="font-code text-[0.88em] px-1.5 py-0.5 rounded-md neu-raised-sm mx-0.5 break-words"
          style={{ color: 'var(--cyber-cyan)' }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (
      (token.startsWith('**') && token.endsWith('**')) ||
      (token.startsWith('__') && token.endsWith('__'))
    ) {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function CodeSnippetBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="neu-raised-sm rounded-xl overflow-hidden my-1">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-black/10 dark:border-white/10">
        <span className="font-code text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
          {lang || 'snippet'}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
          style={{ color: copied ? 'var(--neon-green)' : 'var(--accent-primary)' }}
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre
        className="p-3 font-code text-xs leading-relaxed overflow-x-auto m-0 whitespace-pre"
        style={{ color: 'var(--text-primary)' }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function FormattedCoachText({
  text,
  accentColor = 'var(--accent-primary)',
}: {
  text: string;
  accentColor?: string;
}) {
  const blocks = parseCoachBlocks(text);

  return (
    <div className="flex flex-col gap-2.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
      {blocks.map((block, idx) => {
        if (block.kind === 'heading') {
          return (
            <h4
              key={idx}
              className="font-display font-bold text-xs sm:text-sm tracking-tight pt-1"
              style={{ color: accentColor }}
            >
              {renderInlineTokens(block.text)}
            </h4>
          );
        }

        if (block.kind === 'code') {
          return <CodeSnippetBlock key={idx} lang={block.lang} code={block.code} />;
        }

        if (block.kind === 'ul') {
          return (
            <ul key={idx} className="space-y-1.5 m-0 p-0 list-none">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="font-code font-bold shrink-0 select-none"
                    style={{ color: accentColor }}
                  >
                    –
                  </span>
                  <span className="min-w-0 flex-1">{renderInlineTokens(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.kind === 'ol') {
          return (
            <ol key={idx} className="space-y-1.5 m-0 p-0 list-none">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5">
                  <span
                    className="font-code text-xs font-bold tabular-nums shrink-0 pt-0.5 select-none"
                    style={{ color: accentColor }}
                  >
                    {itemIdx + 1}.
                  </span>
                  <span className="min-w-0 flex-1">{renderInlineTokens(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="m-0">
            {renderInlineTokens(block.text)}
          </p>
        );
      })}
    </div>
  );
}
