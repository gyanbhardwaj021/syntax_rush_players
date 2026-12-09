import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  CoachInsight,
  CoachLanguage,
  CoachQaTurn,
  LanguageId,
  RunHistoryItem,
} from '../types/game';

export const MIN_COACH_QUESTIONS = 5;

function computeLocalTelemetry(
  runHistory: RunHistoryItem[],
  coachLang: CoachLanguage,
): CoachInsight {
  const isHinglishOnly = coachLang === 'hinglish';
  const roundsCompleted = runHistory.length;

  if (roundsCompleted === 0) {
    return {
      ready: false,
      roundsCompleted: 0,
      minRounds: MIN_COACH_QUESTIONS,
      avgWpm: 0,
      avgAccuracy: 100,
      wpmDelta: 0,
      topMistakes: [],
      headline: isHinglishOnly
        ? 'Pehle 5 rounds complete karo — AI Coach aapki keystrokes calibrate kar raha hai.'
        : coachLang === 'both'
          ? 'Complete 5 rounds to unlock diagnostics · Pehle 5 rounds complete karo!'
          : 'Complete 5 rounds to unlock personalized keystroke & speed diagnostics.',
      speedTip: '',
      accuracyTip: '',
      streakTip: '',
      aiEnhanced: false,
    };
  }

  const totalWpm = runHistory.reduce((sum, r) => sum + r.wpm, 0);
  const totalAcc = runHistory.reduce((sum, r) => sum + r.acc, 0);
  const avgWpm = Math.round((totalWpm / roundsCompleted) * 10) / 10;
  const avgAccuracy = Math.round((totalAcc / roundsCompleted) * 10) / 10;

  let wpmDelta = 0;
  if (roundsCompleted >= 4) {
    const newest = runHistory.slice(0, 2);
    const older = runHistory.slice(2);
    const newestAvg = newest.reduce((s, r) => s + r.wpm, 0) / newest.length;
    const olderAvg = older.reduce((s, r) => s + r.wpm, 0) / older.length;
    wpmDelta = Math.round((newestAvg - olderAvg) * 10) / 10;
  }

  const mistakeTotals: Record<string, number> = {};
  runHistory.forEach((run) => {
    Object.entries(run.mistakes || {}).forEach(([k, count]) => {
      mistakeTotals[k] = (mistakeTotals[k] || 0) + count;
    });
  });

  const topMistakes = Object.entries(mistakeTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([key, count]) => ({ key, count }));

  if (roundsCompleted < MIN_COACH_QUESTIONS) {
    return {
      ready: false,
      roundsCompleted,
      minRounds: MIN_COACH_QUESTIONS,
      avgWpm,
      avgAccuracy,
      wpmDelta,
      topMistakes,
      headline: isHinglishOnly
        ? `Calibration chal raha hai (${roundsCompleted}/${MIN_COACH_QUESTIONS} rounds). Steady rhythm rakho!`
        : `Calibrating telemetry (${roundsCompleted}/${MIN_COACH_QUESTIONS} rounds). Keep a steady rhythm!`,
      speedTip: '',
      accuracyTip: '',
      streakTip: '',
      aiEnhanced: false,
    };
  }

  const weakKeyStr =
    topMistakes.length > 0
      ? topMistakes.map((m) => `'${m.key}' (${m.count}x)`).join(', ')
      : isHinglishOnly
        ? 'koi major weak key nahi'
        : 'no recurring weak keys';

  const deltaText =
    wpmDelta >= 1.5
      ? isHinglishOnly
        ? `+${wpmDelta} WPM speed badh rahi hai — rhythm solid hai!`
        : `+${wpmDelta} WPM trend up — your muscle memory is locking in.`
      : wpmDelta <= -1.5
        ? isHinglishOnly
          ? `${wpmDelta} WPM dip aaya hai — syntax symbols par thoda pause lo.`
          : `${wpmDelta} WPM dip vs earlier rounds — slow down slightly before brackets.`
        : isHinglishOnly
          ? 'Speed steady hai — ab 4x streak sustain karne par focus karo.'
          : 'Pace is steady — push for cleaner transitions into 4x streak.';

  const accuracyTip =
    topMistakes.length > 0
      ? isHinglishOnly
        ? `Sabse zyada typos ${weakKeyStr} par aa rahe hain. Shift/symbol keys pe finger anchor rakho.`
        : `Top mistyped keys: ${weakKeyStr}. Anchor your pinky and ring fingers before hitting symbols.`
      : isHinglishOnly
        ? `${avgAccuracy}% accuracy clean hai! Bina backspace pressure ke flow maintain karo.`
        : `Clean ${avgAccuracy}% accuracy with minimal recurring typos — maintain deliberate finger placement.`;

  const streakTip =
    avgAccuracy < 92
      ? isHinglishOnly
        ? 'Accuracy 95%+ le jaane se 3x/4x multiplier automatically double score dega.'
        : 'Aim for 95%+ accuracy first; preserving streaks unlocks 3x and 4x point multipliers.'
      : isHinglishOnly
        ? 'Har round mein 25+ streak hit karo taaki 3x/4x multiplier active rahe.'
        : 'Target 25+ unbroken keystrokes each round to keep 3x and 4x multipliers active.';

  return {
    ready: true,
    roundsCompleted,
    minRounds: MIN_COACH_QUESTIONS,
    avgWpm,
    avgAccuracy,
    wpmDelta,
    topMistakes,
    headline: `${roundsCompleted} rounds analyzed · Avg ${avgWpm} WPM · ${avgAccuracy}% Acc`,
    speedTip: deltaText,
    accuracyTip,
    streakTip,
    aiEnhanced: false,
  };
}

export function useAiCoach(runHistory: RunHistoryItem[], activeLang: LanguageId) {
  const [coachLang, setCoachLang] = useState<CoachLanguage>('both');
  const [aiPlan, setAiPlan] = useState<{ english: string; hinglish: string } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [qaHistory, setQaHistory] = useState<CoachQaTurn[]>([]);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);

  const localInsight = useMemo(
    () => computeLocalTelemetry(runHistory, coachLang),
    [runHistory, coachLang],
  );

  const requestGroqCoach = useCallback(
    async (customQuestion?: string) => {
      if (customQuestion) {
        setQaLoading(true);
        setQaError(null);
      } else {
        setAiLoading(true);
        setAiError(null);
      }

      try {
        const res = await fetch('/api/coach', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: customQuestion ? 'qa' : 'telemetry',
            coachLang,
            activeLang,
            runHistory: runHistory.slice(0, 8),
            topMistakes: localInsight.topMistakes,
            avgWpm: localInsight.avgWpm,
            avgAccuracy: localInsight.avgAccuracy,
            wpmDelta: localInsight.wpmDelta,
            question: customQuestion || '',
          }),
        });

        const rawText = await res.text();
        let payload: {
          english?: string;
          hinglish?: string;
          advice?: string;
          error?: string;
        } = {};
        if (rawText) {
          try {
            payload = JSON.parse(rawText) as typeof payload;
          } catch {
            throw new Error(
              rawText.trim().startsWith('<')
                ? `AI Coach endpoint returned HTML instead of JSON (HTTP ${res.status}). Check that /api/coach is running.`
                : `Invalid AI Coach response (HTTP ${res.status}).`,
            );
          }
        }

        if (!res.ok || (!payload.english && !payload.hinglish && !payload.advice)) {
          throw new Error(payload.error || 'AI Coach service unavailable');
        }

        const english = (payload.english || payload.advice || '').trim();
        const hinglish = (payload.hinglish || payload.advice || '').trim();

        if (customQuestion) {
          const turn: CoachQaTurn = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            question: customQuestion,
            english,
            hinglish,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setQaHistory((prev) => [turn, ...prev]);
        } else {
          setAiPlan({ english, hinglish });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to reach AI Coach';
        if (customQuestion) {
          setQaError(message);
        } else {
          setAiError(message);
        }
      } finally {
        if (customQuestion) {
          setQaLoading(false);
        } else {
          setAiLoading(false);
        }
      }
    },
    [
      activeLang,
      coachLang,
      localInsight.avgAccuracy,
      localInsight.avgWpm,
      localInsight.topMistakes,
      localInsight.wpmDelta,
      runHistory,
    ],
  );

  // Clear stale telemetry AI plan when new round completes
  const latestRunTimestamp = runHistory[0]?.at ?? '';
  const totalRuns = runHistory.length;

  useEffect(() => {
    if (totalRuns >= MIN_COACH_QUESTIONS && latestRunTimestamp) {
      setAiPlan(null);
      setAiError(null);
    }
  }, [totalRuns, latestRunTimestamp]);

  const insight: CoachInsight = useMemo(() => {
    const aiSummary = aiPlan
      ? coachLang === 'hinglish'
        ? aiPlan.hinglish
        : coachLang === 'en'
          ? aiPlan.english
          : `${aiPlan.english}\n\nHinglish:\n${aiPlan.hinglish}`
      : undefined;

    return {
      ...localInsight,
      aiEnhanced: Boolean(aiPlan),
      aiEnglish: aiPlan?.english,
      aiHinglish: aiPlan?.hinglish,
      aiSummary,
      aiError: aiError || undefined,
    };
  }, [localInsight, aiPlan, coachLang, aiError]);

  const latestQa = qaHistory[0] ?? null;

  const clearQa = useCallback(() => {
    setQaHistory([]);
    setQaError(null);
  }, []);

  const qaReply = latestQa
    ? coachLang === 'hinglish'
      ? latestQa.hinglish
      : coachLang === 'en'
        ? latestQa.english
        : `${latestQa.english}\n\nHinglish:\n${latestQa.hinglish}`
    : null;

  return useMemo(
    () => ({
      coachLang,
      setCoachLang,
      insight,
      aiLoading,
      qaHistory,
      qaReply,
      qaLoading,
      qaError,
      requestGroqCoach,
      clearQa,
    }),
    [
      coachLang,
      insight,
      aiLoading,
      qaHistory,
      qaReply,
      qaLoading,
      qaError,
      requestGroqCoach,
      clearQa,
    ],
  );
}
