import type { LanguageId } from '../types/game';

export interface LanguageShortNote {
  summary: string;
  syntaxStyle: string;
  variablesRule: string;
  typingTip: string;
}

export interface LanguageMeta {
  id: LanguageId;
  label: string;
  extension: string;
  fileName: string;
  shortNote: LanguageShortNote;
}

export const LANGUAGE_LIST: LanguageMeta[] = [
  {
    id: 'python',
    label: 'Python',
    extension: '.py',
    fileName: 'main.py',
    shortNote: {
      summary:
        'Readable, high-level language widely used for automation, backend APIs, data science, and AI.',
      syntaxStyle:
        'Blocks use a colon (:) plus 2-space indentation — no curly braces {} or semicolons ;.',
      variablesRule:
        'Dynamic types with simple = assignment; booleans are capitalized (True, False).',
      typingTip:
        'Watch colons after if/for/def, matching quotes inside print(), and exact indentation.',
    },
  },
  {
    id: 'c',
    label: 'C',
    extension: '.c',
    fileName: 'main.c',
    shortNote: {
      summary:
        'Fast systems programming language powering operating systems, embedded firmware, and compilers.',
      syntaxStyle:
        'Statements end with ;, code blocks use { }, and headers like #include <stdio.h> add stdlib tools.',
      variablesRule:
        'Explicit static types (int, float, char); strings are char[] arrays and pointers use * and &.',
      typingTip:
        'Check semicolons, %d/%f/%s format specifiers in printf, and & addresses in scanf.',
    },
  },
  {
    id: 'cpp',
    label: 'C++',
    extension: '.cpp',
    fileName: 'main.cpp',
    shortNote: {
      summary:
        'High-performance compiled language combining C-level memory control with OOP, STL containers, and templates.',
      syntaxStyle:
        'Uses std:: namespace, stream operators (<< for cout, >> for cin), curly braces { }, and semicolons ;.',
      variablesRule:
        'Statically typed with auto inference, std::string, std::vector, and references (&).',
      typingTip:
        'Watch double colons std::, angle brackets <int> in containers, and -> vs << stream arrows.',
    },
  },
  {
    id: 'java',
    label: 'Java',
    extension: '.java',
    fileName: 'Main.java',
    shortNote: {
      summary:
        'Object-oriented, strongly typed language used across enterprise backends, Android apps, and cloud services.',
      syntaxStyle:
        'Code lives inside classes with { } blocks, PascalCase class names, and ; at statement ends.',
      variablesRule:
        'Strict types (int, double, boolean, String); use .equals() for String comparison, not ==.',
      typingTip:
        'Watch capital S in String/System, diamond <> generics, and method calls like System.out.println().',
    },
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    extension: '.js',
    fileName: 'main.js',
    shortNote: {
      summary:
        'The core language of web browsers and Node.js servers for interactive UIs, DOM updates, and async APIs.',
      syntaxStyle:
        'Uses { } blocks, parentheses around conditions, arrow functions =>, and optional ;.',
      variablesRule:
        'Declare constants with const and reassignable bindings with let; prefer strict === equality.',
      typingTip:
        'Watch backticks ` ` for ${} template strings, => arrow syntax, and { } destructuring.',
    },
  },
  {
    id: 'htmlcss',
    label: 'HTML / CSS',
    extension: '.html',
    fileName: 'index.html',
    shortNote: {
      summary:
        'HTML structures webpage content with semantic tags while CSS controls layout, colors, spacing, and responsiveness.',
      syntaxStyle:
        'HTML uses <tag>...</tag> pairs and attributes="..."; CSS uses selector { property: value; }.',
      variablesRule:
        'Classes start with . and IDs with # in CSS; reusable theme tokens live in :root as --vars.',
      typingTip:
        'Watch closing > and </tag> slashes in HTML, plus colons : and trailing ; in CSS rules.',
    },
  },
];

export const LANGUAGE_META_MAP: Record<LanguageId, LanguageMeta> = LANGUAGE_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LanguageId, LanguageMeta>,
);
