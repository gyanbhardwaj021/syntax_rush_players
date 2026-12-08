import React, { useState } from 'react';
import { Bot, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';

type PresetCategory = 'speed' | 'symbols' | 'systems' | 'web';

interface PresetQuestion {
  category: PresetCategory;
  label: string;
  prompt: string;
}

const CATEGORY_TABS: Array<{ id: PresetCategory; label: string }> = [
  { id: 'speed', label: 'Speed & Streaks' },
  { id: 'symbols', label: 'Symbols & Weak Keys' },
  { id: 'systems', label: 'C, C++ & Java' },
  { id: 'web', label: 'Python, JS & Web' },
];

const PRESET_QUESTIONS: PresetQuestion[] = [
  // Speed & Streaks
  {
    category: 'speed',
    label: 'Reach 40+ WPM Safely',
    prompt:
      'How do I push my coding speed above 40 WPM without breaking my accuracy and losing my 4x streak multiplier?',
  },
  {
    category: 'speed',
    label: 'Beat 20s Hard Timer Panic',
    prompt:
      'I panic and make typos when the 20s Hard countdown turns red. How should I pace my eyes and fingers?',
  },
  {
    category: 'speed',
    label: 'Smooth Tab & Enter Rhythm',
    prompt:
      'Give me a finger-placement rhythm tip for handling Tab 2-space indentation and Enter newlines smoothly.',
  },
  {
    category: 'speed',
    label: 'Custom 60s Warm-Up Plan',
    prompt:
      'Based on my recent telemetry and WPM trend, design a focused 60-second warm-up routine before my next round.',
  },

  // Symbols & Weak Keys
  {
    category: 'symbols',
    label: 'Stop Mistyping Brackets & ;',
    prompt:
      'How can I stop mistyping (), {}, [], colons, and semicolons when typing code fast?',
  },
  {
    category: 'symbols',
    label: 'Fix My Top Mistyped Keys',
    prompt:
      'Look at my top mistyped keys in telemetry and give me a targeted drill to fix them immediately.',
  },
  {
    category: 'symbols',
    label: 'Quotes & Backticks Accuracy',
    prompt:
      'I always mix up single quotes, double quotes, and backticks (`). What finger technique helps avoid those typos?',
  },
  {
    category: 'symbols',
    label: 'camelCase vs snake_case Speed',
    prompt:
      'How can I type Shift+underscore (_) in Python/C and camelCase capitals in Java/JS faster without slowing down?',
  },

  // C, C++ & Java
  {
    category: 'systems',
    label: 'C Pointers (*ptr vs &var)',
    prompt:
      'Explain C pointers (*ptr vs &var) in simple beginner terms with a quick mental trick so I remember them while typing.',
  },
  {
    category: 'systems',
    label: 'C++ vector, auto & -> Tips',
    prompt:
      'What are the most common beginner mistakes in C++ with std::vector, references (&), and std::cout << syntax?',
  },
  {
    category: 'systems',
    label: 'Java == vs .equals() & <>',
    prompt:
      'Why does Java use .equals() instead of == for Strings, and how can I type generics (<>) and System.out.println faster?',
  },
  {
    category: 'systems',
    label: 'C malloc/free vs C++ unique_ptr',
    prompt:
      'Compare C dynamic memory (malloc/free) with C++ smart pointers (std::make_unique) for a rookie developer.',
  },

  // Python, JS & Web
  {
    category: 'web',
    label: 'Python List Comprehension',
    prompt:
      'When should I use a Python list comprehension vs a normal for loop, and how do I read its syntax quickly?',
  },
  {
    category: 'web',
    label: 'JS Arrow =>, .map & .filter',
    prompt:
      'Explain JavaScript arrow functions (=>) with .map() and .filter() simply, plus tips to type => without errors.',
  },
  {
    category: 'web',
    label: 'CSS Flexbox vs Grid Guide',
    prompt:
      'When should I choose display: flex vs display: grid in CSS, and what properties matter most for beginners?',
  },
  {
    category: 'web',
    label: 'Python vs JS Syntax Traps',
    prompt:
      'When switching between Python, JavaScript, and C/Java in SYNTAX RUSH, how do I avoid mixing up colons, braces, and semicolons?',
  },
];

export function AiCoachModal() {
  const { activeModal, setActiveModal, aiCoach, typingState } = useGame();
  const [question, setQuestion] = useState('');
  const [activeCategory, setActiveCategory] = useState<PresetCategory>('speed');

  if (activeModal !== 'coach') return null;

  const {
    coachLang,
    setCoachLang,
    insight,
    aiLoading,
    qaHistory,
    qaLoading,
    qaError,
    requestGroqCoach,
    clearQa,
  } = aiCoach;

  const visiblePresets = PRESET_QUESTIONS.filter((item) => item.category === activeCategory);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || qaLoading) return;
    setQuestion('');
    await requestGroqCoach(trimmed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 72%, rgba(0,0,0,0.45))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-coach-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-3xl max-h-[90vh] p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Bot className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <h2 id="ai-coach-title" className="font-display text-lg font-bold">
                AI Syntax & Speed Mentor
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Groq Coach (Llama 3.3 70B) · Active Language: {typingState.lang.toUpperCase()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCoachLang('both')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                coachLang === 'both' ? 'active-lang' : ''
              }`}
            >
              Both (EN + Hinglish)
            </button>
            <button
              type="button"
              onClick={() => setCoachLang('en')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                coachLang === 'en' ? 'active-lang' : ''
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setCoachLang('hinglish')}
              className={`neu-keycap rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                coachLang === 'hinglish' ? 'active-lang' : ''
              }`}
            >
              Hinglish
            </button>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close AI Coach"
              className="neu-keycap rounded-xl p-2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calibration / Telemetry Summary */}
        <div className="neu-inset rounded-2xl p-4 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-code text-xs font-semibold" style={{ color: 'var(--cyber-cyan)' }}>
              {insight.roundsCompleted}/{insight.minRounds} calibration runs · Avg{' '}
              {insight.avgWpm.toFixed(1)} WPM · {insight.avgAccuracy.toFixed(1)}% Acc
            </span>
            {insight.ready && (
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void requestGroqCoach()}
                className="neu-keycap rounded-lg px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                style={{ color: 'var(--accent-primary)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{aiLoading ? 'Analyzing...' : 'Refresh Groq Plan'}</span>
              </button>
            )}
          </div>

          {!insight.ready ? (
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {insight.headline}
            </p>
          ) : (
            <div className="space-y-1.5 text-xs sm:text-sm">
              <p>
                <strong style={{ color: 'var(--laser-pink)' }}>Weak Keys:</strong>{' '}
                {insight.accuracyTip}
              </p>
              <p>
                <strong style={{ color: 'var(--cyber-cyan)' }}>Speed Trend:</strong>{' '}
                {insight.speedTip}
              </p>
              <p>
                <strong style={{ color: 'var(--amber-warn)' }}>Streak Plan:</strong>{' '}
                {insight.streakTip}
              </p>
              {insight.aiSummary && (
                <div className="pt-2 border-t border-black/10 dark:border-white/10 whitespace-pre-line">
                  {insight.aiSummary}
                </div>
              )}
              {insight.aiError && (
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {insight.aiError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Categorized Preset Questions (16 total) */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              16 Preset Coaching Questions
            </span>
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Preset categories">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    activeCategory === cat.id ? 'active-lang' : ''
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visiblePresets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={qaLoading}
                onClick={() => void requestGroqCoach(preset.prompt)}
                className="neu-keycap rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold cursor-pointer min-h-[42px] disabled:opacity-50"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Q&A Mentor Form */}
        <form onSubmit={handleAsk} className="flex gap-2.5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Apna koi bhi question pucho (English or Hinglish)..."
            aria-label="Ask custom question to Groq AI Coach"
            className="neu-input flex-1 rounded-xl px-4 py-2.5 text-xs sm:text-sm min-h-[44px]"
          />
          <button
            type="submit"
            disabled={qaLoading || !question.trim()}
            className="neu-keycap rounded-xl px-4 py-2.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 min-h-[44px]"
            style={{ color: 'var(--accent-primary)' }}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{qaLoading ? 'Thinking...' : 'Ask Groq'}</span>
          </button>
        </form>

        {qaError && (
          <p className="text-xs font-semibold" style={{ color: 'var(--laser-pink)' }} role="alert">
            {qaError}
          </p>
        )}

        {/* Interactive Bilingual Q&A Conversation History */}
        {qaHistory.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Coach Answers ({qaHistory.length})
              </span>
              <button
                type="button"
                onClick={clearQa}
                className="neu-keycap rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                style={{ color: 'var(--laser-pink)' }}
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
              {qaHistory.map((turn) => (
                <div key={turn.id} className="neu-inset rounded-xl p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                      Q: {turn.question}
                    </p>
                    <span
                      className="font-code text-[11px] shrink-0"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {turn.createdAt}
                    </span>
                  </div>

                  {(coachLang === 'both' || coachLang === 'en') && turn.english && (
                    <div className="space-y-1">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wide"
                        style={{ color: 'var(--cyber-cyan)' }}
                      >
                        English
                      </span>
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        {turn.english}
                      </p>
                    </div>
                  )}

                  {(coachLang === 'both' || coachLang === 'hinglish') && turn.hinglish && (
                    <div className="space-y-1 pt-1 border-t border-black/10 dark:border-white/10">
                      <span
                        className="text-[11px] font-bold uppercase tracking-wide"
                        style={{ color: 'var(--neon-green)' }}
                      >
                        Hinglish
                      </span>
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line">
                        {turn.hinglish}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
