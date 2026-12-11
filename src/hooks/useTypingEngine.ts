import { useCallback, useEffect, useRef, useState } from 'react';
import { getCampaignsForTrack, personalizeSnippet } from '../data/campaigns';
import type {
  LanguageId,
  PracticeTrack,
  RunHistoryItem,
  TypingSkillLevel,
  TypingState,
} from '../types/game';
import {
  calculateAccuracy,
  calculateCompletionBonus,
  calculateKeystrokePoints,
  calculateLiveWpm,
  calculateStars,
  formatMistakeKeyLabel,
  isTimerEnabledForTrack,
} from '../utils/formulas';

interface UseTypingEngineParams {
  initialTrack?: PracticeTrack;
  initialLang?: LanguageId;
  initialLevelIndex?: number;
  playerCallsign?: string;
  typingSkill?: TypingSkillLevel;
  playKeyHit: (streak: number) => void;
  playTypoBuzz: () => void;
  playVictoryArpeggio: () => void;
  playTimeoutAlarm: () => void;
  onCompleteRound: (result: {
    track: PracticeTrack;
    lang: LanguageId;
    levelIndex: number;
    stars: 1 | 2 | 3;
    pts: number;
    wpm: number;
    acc: number;
    bestSessionStreak: number;
    runItem: RunHistoryItem;
  }) => void;
}

function createInitialTypingState(
  lang: LanguageId,
  levelIndex: number,
  playerCallsign?: string,
  track: PracticeTrack = 'topics',
): TypingState {
  const levels = getCampaignsForTrack(track)[lang];
  const safeIndex = Math.max(0, Math.min(levels.length - 1, levelIndex));
  const level = levels[safeIndex];
  const targetCode = personalizeSnippet(level.code, playerCallsign);
  let initialCharIndex = 0;
  while (initialCharIndex < targetCode.length && targetCode[initialCharIndex] === '\n') {
    initialCharIndex += 1;
  }
  return {
    track,
    lang,
    levelIndex: safeIndex,
    targetCode,
    snippetTitle: level.title,
    charIndex: initialCharIndex,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    errors: 0,
    streak: 0,
    bestSessionStreak: 0,
    startTimeMs: null,
    elapsedSeconds: 0,
    timeLimitSec: level.timeLimitSec,
    timeRemainingSec: level.timeLimitSec,
    timedOut: false,
    completed: false,
    errorFlashIndex: -1,
    roundMistakes: {},
  };
}

export function useTypingEngine({
  initialTrack = 'topics',
  initialLang = 'python',
  initialLevelIndex = 0,
  playerCallsign,
  typingSkill = 'intermediate',
  playKeyHit,
  playTypoBuzz,
  playVictoryArpeggio,
  playTimeoutAlarm,
  onCompleteRound,
}: UseTypingEngineParams) {
  const playerCallsignRef = useRef<string | undefined>(playerCallsign);
  playerCallsignRef.current = playerCallsign;

  const typingSkillRef = useRef<TypingSkillLevel>(typingSkill);
  typingSkillRef.current = typingSkill;

  const [typingState, setTypingState] = useState<TypingState>(() =>
    createInitialTypingState(initialLang, initialLevelIndex, playerCallsign, initialTrack),
  );
  const [sessionPoints, setSessionPoints] = useState(0);
  const [lastCompletion, setLastCompletion] = useState<{
    stars: 1 | 2 | 3;
    bonusPts: number;
    totalRoundPts: number;
    wpm: number;
    acc: number;
  } | null>(null);

  const stateRef = useRef<TypingState>(typingState);
  stateRef.current = typingState;

  const sessionPointsRef = useRef<number>(sessionPoints);
  sessionPointsRef.current = sessionPoints;

  const advanceTimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const timeoutPlayedRef = useRef(false);

  const clearPendingTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
  }, []);

  const loadLevel = useCallback(
    (
      lang: LanguageId,
      levelIndex: number,
      callsignOverride?: string,
      trackOverride?: PracticeTrack,
    ) => {
      clearPendingTimers();
      timeoutPlayedRef.current = false;
      const activeCallsign = callsignOverride ?? playerCallsignRef.current;
      const activeTrack = trackOverride ?? stateRef.current.track;
      const next = createInitialTypingState(lang, levelIndex, activeCallsign, activeTrack);
      stateRef.current = next;
      sessionPointsRef.current = 0;
      setTypingState(next);
      setSessionPoints(0);
      setLastCompletion(null);
    },
    [clearPendingTimers],
  );

  const retryLevel = useCallback(() => {
    const cur = stateRef.current;
    loadLevel(cur.lang, cur.levelIndex, undefined, cur.track);
  }, [loadLevel]);

  // Clear timeout state if user switches to an untimed skill stage or track
  useEffect(() => {
    if (!isTimerEnabledForTrack(typingSkill, typingState.track) && typingState.timedOut) {
      timeoutPlayedRef.current = false;
      setTypingState((prev) => ({
        ...prev,
        timedOut: false,
        timeRemainingSec: prev.timeLimitSec,
      }));
    }
  }, [typingSkill, typingState.track, typingState.timedOut]);

  // 60ms lazy countdown loop (active only when timer is enabled for skill stage + track)
  useEffect(() => {
    if (
      !isTimerEnabledForTrack(typingSkill, typingState.track) ||
      typingState.startTimeMs === null ||
      typingState.timedOut ||
      typingState.completed
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const cur = stateRef.current;
      if (
        !isTimerEnabledForTrack(typingSkillRef.current, cur.track) ||
        cur.startTimeMs === null ||
        cur.timedOut ||
        cur.completed
      ) {
        return;
      }

      const elapsed = Math.max(0, (Date.now() - cur.startTimeMs) / 1000);
      const remaining = Math.max(0, cur.timeLimitSec - elapsed);

      if (remaining <= 0) {
        if (!timeoutPlayedRef.current) {
          timeoutPlayedRef.current = true;
          playTimeoutAlarm();
        }
        setTypingState((prev) => ({
          ...prev,
          elapsedSeconds: prev.timeLimitSec,
          timeRemainingSec: 0,
          timedOut: true,
        }));
      } else {
        setTypingState((prev) => ({
          ...prev,
          elapsedSeconds: elapsed,
          timeRemainingSec: remaining,
        }));
      }
    }, 60);

    return () => window.clearInterval(intervalId);
  }, [
    typingSkill,
    typingState.track,
    typingState.startTimeMs,
    typingState.timedOut,
    typingState.completed,
    playTimeoutAlarm,
  ]);

  useEffect(() => () => clearPendingTimers(), [clearPendingTimers]);

  const feedChars = useCallback(
    (chars: string) => {
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === '\n') continue;
        const cur = stateRef.current;
        if (cur.timedOut || cur.completed) return;

        const nowMs = Date.now();
        const activeStartMs = cur.startTimeMs ?? nowMs;
        const elapsed = Math.max(0, (nowMs - activeStartMs) / 1000);
        const isTimedTrack = isTimerEnabledForTrack(typingSkillRef.current, cur.track);
        const remaining = isTimedTrack
          ? Math.max(0, cur.timeLimitSec - elapsed)
          : cur.timeLimitSec;

        if (isTimedTrack && remaining <= 0 && cur.startTimeMs !== null) {
          if (!timeoutPlayedRef.current) {
            timeoutPlayedRef.current = true;
            playTimeoutAlarm();
          }
          const timedOutState: TypingState = {
            ...cur,
            elapsedSeconds: cur.timeLimitSec,
            timeRemainingSec: 0,
            timedOut: true,
          };
          stateRef.current = timedOutState;
          setTypingState(timedOutState);
          return;
        }

        const expected = cur.targetCode[cur.charIndex];
        if (expected === undefined) return;

        if (ch === expected) {
          let nextCharIndex = cur.charIndex + 1;
          while (
            nextCharIndex < cur.targetCode.length &&
            cur.targetCode[nextCharIndex] === '\n'
          ) {
            nextCharIndex += 1;
          }
          const nextTotal = cur.totalKeystrokes + 1;
          const nextCorrect = cur.correctKeystrokes + 1;
          const nextStreak = cur.streak + 1;
          const nextBestStreak = Math.max(cur.bestSessionStreak, nextStreak);
          const earnedPts = calculateKeystrokePoints(nextStreak);
          const nextSessionPts = sessionPointsRef.current + earnedPts;

          sessionPointsRef.current = nextSessionPts;
          setSessionPoints(nextSessionPts);

          const isDone = nextCharIndex >= cur.targetCode.length;

          const updatedState: TypingState = {
            ...cur,
            charIndex: nextCharIndex,
            totalKeystrokes: nextTotal,
            correctKeystrokes: nextCorrect,
            streak: nextStreak,
            bestSessionStreak: nextBestStreak,
            startTimeMs: activeStartMs,
            elapsedSeconds: elapsed,
            timeRemainingSec: remaining,
            completed: isDone,
            errorFlashIndex: -1,
          };

          stateRef.current = updatedState;
          setTypingState(updatedState);

          if (isDone) {
            playVictoryArpeggio();
            const finalElapsed = Math.max(0.15, elapsed);
            const finalWpm = calculateLiveWpm(nextCorrect, finalElapsed);
            const finalAcc = calculateAccuracy(nextTotal, cur.errors);
            const stars = calculateStars(finalAcc, finalWpm);
            const bonusPts = calculateCompletionBonus(isTimedTrack ? remaining : 0);
            const totalRoundPts = nextSessionPts + bonusPts;

            setLastCompletion({
              stars,
              bonusPts,
              totalRoundPts,
              wpm: finalWpm,
              acc: finalAcc,
            });

            const modeMap: Record<LanguageId, RunHistoryItem['mode']> = {
              python: 'PYTHON',
              javascript: 'JAVASCRIPT',
              htmlcss: 'HTMLCSS',
              c: 'C',
              cpp: 'CPP',
              java: 'JAVA',
            };

            const runItem: RunHistoryItem = {
              mode: modeMap[cur.lang],
              title: cur.snippetTitle,
              wpm: finalWpm,
              acc: finalAcc,
              errors: cur.errors,
              mistakes: { ...cur.roundMistakes },
              streak: nextBestStreak,
              pts: totalRoundPts,
              at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };

            onCompleteRound({
              track: cur.track,
              lang: cur.lang,
              levelIndex: cur.levelIndex,
              stars,
              pts: totalRoundPts,
              wpm: finalWpm,
              acc: finalAcc,
              bestSessionStreak: nextBestStreak,
              runItem,
            });

            const maxIndex = getCampaignsForTrack(cur.track)[cur.lang].length - 1;
            if (cur.levelIndex < maxIndex) {
              const targetLang = cur.lang;
              const targetTrack = cur.track;
              const nextIdx = cur.levelIndex + 1;
              advanceTimerRef.current = window.setTimeout(() => {
                loadLevel(targetLang, nextIdx, undefined, targetTrack);
              }, 950);
            }
          } else {
            playKeyHit(nextStreak);
          }
        } else {
          // Mistyped character
          playTypoBuzz();
          const keyLabel = formatMistakeKeyLabel(expected);
          const nextMistakes = {
            ...cur.roundMistakes,
            [keyLabel]: (cur.roundMistakes[keyLabel] || 0) + 1,
          };

          const updatedState: TypingState = {
            ...cur,
            totalKeystrokes: cur.totalKeystrokes + 1,
            errors: cur.errors + 1,
            streak: 0,
            startTimeMs: activeStartMs,
            elapsedSeconds: elapsed,
            timeRemainingSec: remaining,
            errorFlashIndex: cur.charIndex,
            roundMistakes: nextMistakes,
          };

          stateRef.current = updatedState;
          setTypingState(updatedState);

          if (flashTimerRef.current !== null) {
            window.clearTimeout(flashTimerRef.current);
          }
          flashTimerRef.current = window.setTimeout(() => {
            setTypingState((prev) =>
              prev.errorFlashIndex === -1 ? prev : { ...prev, errorFlashIndex: -1 },
            );
          }, 220);
        }
      }
    },
    [
      loadLevel,
      onCompleteRound,
      playKeyHit,
      playTimeoutAlarm,
      playTypoBuzz,
      playVictoryArpeggio,
    ],
  );

  const handleKeyDown = useCallback(
    (key: string, preventDefault?: () => void) => {
      const cur = stateRef.current;

      if (key === 'Tab') {
        preventDefault?.();
        if (!cur.timedOut && !cur.completed) {
          feedChars('  ');
        }
        return;
      }

      if (key === 'Enter') {
        preventDefault?.();
        if (cur.timedOut) {
          retryLevel();
        }
        return;
      }

      if (key.length === 1) {
        preventDefault?.();
        feedChars(key);
      }
    },
    [feedChars, retryLevel],
  );

  const liveWpm = calculateLiveWpm(typingState.correctKeystrokes, typingState.elapsedSeconds);
  const liveAccuracy = calculateAccuracy(typingState.totalKeystrokes, typingState.errors);

  return {
    typingState,
    sessionPoints,
    liveWpm,
    liveAccuracy,
    lastCompletion,
    loadLevel,
    retryLevel,
    feedChars,
    handleKeyDown,
  };
}
