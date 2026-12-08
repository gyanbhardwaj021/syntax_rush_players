import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  LanguageId,
  PlayerLeaderboardEntry,
  PlayerProgress,
  RunHistoryItem,
} from '../types/game';
import { calculateRankRp, countClearedLevels, countTotalStars } from '../utils/formulas';
import { hashSecret, normalizeCallsign, toUsernameKey, verifySecret } from '../utils/security';
import { useArcadeSynth } from '../hooks/useArcadeSynth';
import { useSupabaseSync } from '../hooks/useSupabaseSync';
import { useAiCoach } from '../hooks/useAiCoach';
import { useTypingEngine } from '../hooks/useTypingEngine';

const ACCOUNTS_STORAGE_KEY = 'syntax_rush_accounts_v1';
const ACTIVE_SESSION_KEY = 'syntax_rush_active_user_v1';

export type ModalId = null | 'gate' | 'map' | 'rivals' | 'supabase' | 'coach';

function createBlankProgress(callsign: string, passwordHash = ''): PlayerProgress {
  return {
    callsign,
    passwordHash,
    soundEnabled: true,
    crtEnabled: true, // true = Light Ceramic Soft UI, false = Dark Obsidian
    totalScore: 0,
    bestWpm: 0,
    bestAccuracy: 100,
    bestStreak: 0,
    unlocked: { python: 0, javascript: 0, htmlcss: 0, c: 0, cpp: 0, java: 0 },
    stars: {
      python: Array(30).fill(0),
      javascript: Array(30).fill(0),
      htmlcss: Array(30).fill(0),
      c: Array(30).fill(0),
      cpp: Array(30).fill(0),
      java: Array(30).fill(0),
    },
    runHistory: [],
  };
}

function normalizeProgress(raw: PlayerProgress): PlayerProgress {
  const base = createBlankProgress(raw.callsign || 'Player', raw.passwordHash || '');
  const ensureStars = (arr?: number[]) =>
    Array.from({ length: 30 }, (_, idx) => (Array.isArray(arr) ? Number(arr[idx] || 0) : 0));

  return {
    ...base,
    ...raw,
    unlocked: {
      ...base.unlocked,
      ...(raw.unlocked || {}),
    },
    stars: {
      python: ensureStars(raw.stars?.python),
      javascript: ensureStars(raw.stars?.javascript),
      htmlcss: ensureStars(raw.stars?.htmlcss),
      c: ensureStars(raw.stars?.c),
      cpp: ensureStars(raw.stars?.cpp),
      java: ensureStars(raw.stars?.java),
    },
    runHistory: Array.isArray(raw.runHistory) ? raw.runHistory.slice(0, 25) : [],
  };
}

function loadAccountsRegistry(): Record<string, PlayerProgress> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PlayerProgress>;
    if (!parsed || typeof parsed !== 'object') return {};
    const normalized: Record<string, PlayerProgress> = {};
    Object.entries(parsed).forEach(([k, v]) => {
      if (v && typeof v === 'object') {
        normalized[k] = normalizeProgress(v);
      }
    });
    return normalized;
  } catch {
    return {};
  }
}

function saveAccountsRegistry(registry: Record<string, PlayerProgress>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(registry));
}

function loadInitialSession(): {
  progress: PlayerProgress;
  isGuestSession: boolean;
  accounts: Record<string, PlayerProgress>;
} {
  const accounts = loadAccountsRegistry();
  if (typeof window !== 'undefined') {
    const activeKey = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (activeKey && accounts[activeKey]) {
      return {
        progress: accounts[activeKey],
        isGuestSession: false,
        accounts,
      };
    }
  }
  return {
    progress: createBlankProgress('Guest Rookie', ''),
    isGuestSession: true,
    accounts,
  };
}

interface GameContextValue {
  progress: PlayerProgress;
  isGuestSession: boolean;
  isLocked: boolean;
  activeModal: ModalId;
  setActiveModal: (modal: ModalId) => void;
  typingState: ReturnType<typeof useTypingEngine>['typingState'];
  sessionPoints: number;
  liveWpm: number;
  liveAccuracy: number;
  lastCompletion: ReturnType<typeof useTypingEngine>['lastCompletion'];
  selectLanguage: (lang: LanguageId) => void;
  selectLevel: (lang: LanguageId, levelIndex: number) => void;
  retryLevel: () => void;
  feedChars: (chars: string) => void;
  handleKeyDown: (key: string, preventDefault?: () => void) => void;
  toggleSound: () => void;
  toggleTheme: () => void;
  resetProgress: () => void;
  loginAccount: (callsign: string, secret: string) => Promise<{ ok: boolean; error?: string }>;
  signUpAccount: (callsign: string, secret: string) => Promise<{ ok: boolean; error?: string }>;
  enterGuestMode: () => void;
  logoutAndLock: () => void;
  supabase: ReturnType<typeof useSupabaseSync>;
  aiCoach: ReturnType<typeof useAiCoach>;
  leaderboard: PlayerLeaderboardEntry[];
  leaderboardLoading: boolean;
  refreshLeaderboard: () => Promise<void>;
  compilerImport: { lang: LanguageId; code: string; seq: number } | null;
  loadInCompiler: (lang: LanguageId, code: string) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadInitialSession(), []);
  const [accounts, setAccounts] = useState<Record<string, PlayerProgress>>(initial.accounts);
  const [progress, setProgress] = useState<PlayerProgress>(initial.progress);
  const [isGuestSession, setIsGuestSession] = useState<boolean>(initial.isGuestSession);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [leaderboard, setLeaderboard] = useState<PlayerLeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [compilerImport, setCompilerImport] = useState<{
    lang: LanguageId;
    code: string;
    seq: number;
  } | null>(null);

  const supabase = useSupabaseSync();
  const synth = useArcadeSynth(progress.soundEnabled);

  // Apply Light Ceramic (:root) vs Dark Obsidian (.dark-neu)
  useEffect(() => {
    const root = document.documentElement;
    if (progress.crtEnabled) {
      root.classList.remove('dark-neu');
    } else {
      root.classList.add('dark-neu');
    }
  }, [progress.crtEnabled]);

  const persistProgress = useCallback(
    (nextProgress: PlayerProgress, guest: boolean) => {
      setProgress(nextProgress);
      if (guest) return;

      const key = toUsernameKey(nextProgress.callsign);
      if (!key) return;
      setAccounts((prev) => {
        const updated = { ...prev, [key]: nextProgress };
        saveAccountsRegistry(updated);
        return updated;
      });
      void supabase.upsertProfile(nextProgress);
    },
    [supabase],
  );

  const handleCompleteRound = useCallback(
    (result: {
      lang: LanguageId;
      levelIndex: number;
      stars: 1 | 2 | 3;
      pts: number;
      wpm: number;
      acc: number;
      bestSessionStreak: number;
      runItem: RunHistoryItem;
    }) => {
      setProgress((prev) => {
        const prevStars = prev.stars[result.lang] || Array(30).fill(0);
        const nextLangStars = [...prevStars];
        nextLangStars[result.levelIndex] = Math.max(
          nextLangStars[result.levelIndex] || 0,
          result.stars,
        );

        const nextUnlockedVal = Math.min(
          29,
          Math.max(prev.unlocked[result.lang] || 0, result.levelIndex + 1),
        );

        const nextHistory = [result.runItem, ...(prev.runHistory || [])].slice(0, 25);
        const nextBestAcc =
          prev.runHistory.length === 0
            ? result.acc
            : Math.max(prev.bestAccuracy, result.acc);

        const updated: PlayerProgress = {
          ...prev,
          totalScore: prev.totalScore + result.pts,
          bestWpm: Math.max(prev.bestWpm, result.wpm),
          bestAccuracy: nextBestAcc,
          bestStreak: Math.max(prev.bestStreak, result.bestSessionStreak),
          unlocked: {
            ...prev.unlocked,
            [result.lang]: nextUnlockedVal,
          },
          stars: {
            ...prev.stars,
            [result.lang]: nextLangStars,
          },
          runHistory: nextHistory,
        };

        if (!isGuestSession) {
          const key = toUsernameKey(updated.callsign);
          if (key) {
            setAccounts((accPrev) => {
              const nextAccounts = { ...accPrev, [key]: updated };
              saveAccountsRegistry(nextAccounts);
              return nextAccounts;
            });
            void supabase.upsertProfile(updated);
          }
        }
        return updated;
      });
    },
    [isGuestSession, supabase],
  );

  const engine = useTypingEngine({
    initialLang: 'python',
    initialLevelIndex: initial.progress.unlocked.python || 0,
    playKeyHit: synth.playKeyHit,
    playTypoBuzz: synth.playTypoBuzz,
    playVictoryArpeggio: synth.playVictoryArpeggio,
    playTimeoutAlarm: synth.playTimeoutAlarm,
    onCompleteRound: handleCompleteRound,
  });

  const aiCoach = useAiCoach(progress.runHistory, engine.typingState.lang);

  const selectLanguage = useCallback(
    (lang: LanguageId) => {
      const targetIndex = Math.min(29, progress.unlocked[lang] || 0);
      engine.loadLevel(lang, targetIndex);
    },
    [engine, progress.unlocked],
  );

  const selectLevel = useCallback(
    (lang: LanguageId, levelIndex: number) => {
      engine.loadLevel(lang, levelIndex);
    },
    [engine],
  );

  const toggleSound = useCallback(() => {
    const next = { ...progress, soundEnabled: !progress.soundEnabled };
    persistProgress(next, isGuestSession);
  }, [isGuestSession, persistProgress, progress]);

  const toggleTheme = useCallback(() => {
    const next = { ...progress, crtEnabled: !progress.crtEnabled };
    persistProgress(next, isGuestSession);
  }, [isGuestSession, persistProgress, progress]);

  const resetProgress = useCallback(() => {
    const fresh = createBlankProgress(progress.callsign, progress.passwordHash);
    fresh.soundEnabled = progress.soundEnabled;
    fresh.crtEnabled = progress.crtEnabled;
    persistProgress(fresh, isGuestSession);
    engine.loadLevel(engine.typingState.lang, 0);
  }, [engine, isGuestSession, persistProgress, progress.callsign, progress.crtEnabled, progress.passwordHash, progress.soundEnabled]);

  const signUpAccount = useCallback(
    async (rawCallsign: string, secret: string): Promise<{ ok: boolean; error?: string }> => {
      const callsign = normalizeCallsign(rawCallsign);
      const key = toUsernameKey(callsign);

      if (callsign.length < 2 || key.length < 2) {
        return { ok: false, error: 'Coder Name must be at least 2 alphanumeric characters.' };
      }
      if (secret.length < 4) {
        return { ok: false, error: 'Password / PIN must be at least 4 characters.' };
      }
      if (accounts[key]) {
        return { ok: false, error: 'That Coder Name already exists locally. Log in instead.' };
      }

      if (supabase.isConfigured) {
        const cloudRow = await supabase.fetchAccountByCallsign(callsign);
        if (cloudRow) {
          return { ok: false, error: 'That Coder Name is already claimed in Cloud.' };
        }
      }

      const passwordHash = hashSecret(callsign, secret);
      const fresh = createBlankProgress(callsign, passwordHash);
      fresh.soundEnabled = progress.soundEnabled;
      fresh.crtEnabled = progress.crtEnabled;

      const nextAccounts = { ...accounts, [key]: fresh };
      setAccounts(nextAccounts);
      saveAccountsRegistry(nextAccounts);
      window.localStorage.setItem(ACTIVE_SESSION_KEY, key);

      setProgress(fresh);
      setIsGuestSession(false);
      setIsLocked(false);
      setActiveModal(null);
      engine.loadLevel('python', 0);

      if (supabase.isConfigured) {
        void supabase.upsertProfile(fresh);
      }

      return { ok: true };
    },
    [accounts, engine, progress.crtEnabled, progress.soundEnabled, supabase],
  );

  const loginAccount = useCallback(
    async (rawCallsign: string, secret: string): Promise<{ ok: boolean; error?: string }> => {
      const callsign = normalizeCallsign(rawCallsign);
      const key = toUsernameKey(callsign);
      if (!key) {
        return { ok: false, error: 'Enter a valid Coder Name.' };
      }

      let found = accounts[key] || null;
      if (!found && supabase.isConfigured) {
        const cloudRow = await supabase.fetchAccountByCallsign(callsign);
        if (cloudRow) {
          const restored: PlayerProgress =
            cloudRow.progress_json && cloudRow.progress_json.callsign
              ? normalizeProgress(cloudRow.progress_json)
              : {
                  ...createBlankProgress(cloudRow.callsign, cloudRow.password_hash),
                  totalScore: cloudRow.total_score,
                  bestWpm: cloudRow.best_wpm,
                  bestAccuracy: cloudRow.best_accuracy,
                  bestStreak: cloudRow.best_streak,
                };
          found = restored;
        }
      }

      if (!found) {
        return { ok: false, error: 'Account not found. Sign Up to claim this Coder Name.' };
      }

      if (!verifySecret(found.callsign, secret, found.passwordHash)) {
        return { ok: false, error: 'Incorrect Password / PIN for this Coder Name.' };
      }

      const nextAccounts = { ...accounts, [key]: found };
      setAccounts(nextAccounts);
      saveAccountsRegistry(nextAccounts);
      window.localStorage.setItem(ACTIVE_SESSION_KEY, key);

      setProgress(found);
      setIsGuestSession(false);
      setIsLocked(false);
      setActiveModal(null);
      engine.loadLevel(engine.typingState.lang, found.unlocked[engine.typingState.lang] || 0);

      return { ok: true };
    },
    [accounts, engine, supabase],
  );

  const enterGuestMode = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    const guestProfile = createBlankProgress('Guest Rookie', '');
    guestProfile.soundEnabled = progress.soundEnabled;
    guestProfile.crtEnabled = progress.crtEnabled;
    setProgress(guestProfile);
    setIsGuestSession(true);
    setIsLocked(false);
    setActiveModal(null);
    engine.loadLevel('python', 0);
  }, [engine, progress.crtEnabled, progress.soundEnabled]);

  const logoutAndLock = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    setIsLocked(true);
    setActiveModal('gate');
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    try {
      const localEntries: PlayerLeaderboardEntry[] = Object.entries(accounts).map(([key, acc]) => {
        const cleared = countClearedLevels(acc);
        const starsTotal = countTotalStars(acc);
        return {
          usernameKey: key,
          callsign: acc.callsign,
          totalScore: acc.totalScore,
          bestWpm: acc.bestWpm,
          bestAccuracy: acc.bestAccuracy,
          bestStreak: acc.bestStreak,
          clearedCount: cleared,
          starsTotal,
          rankRp: calculateRankRp(acc.totalScore, acc.bestWpm, acc.bestAccuracy, cleared),
          source: 'local',
        };
      });

      const mergedMap = new Map<string, PlayerLeaderboardEntry>();
      localEntries.forEach((entry) => mergedMap.set(entry.usernameKey, entry));

      if (supabase.isConfigured) {
        const cloudEntries = await supabase.fetchLeaderboard();
        cloudEntries.forEach((entry) => {
          const existing = mergedMap.get(entry.usernameKey);
          if (!existing || entry.rankRp >= existing.rankRp) {
            mergedMap.set(entry.usernameKey, entry);
          }
        });
      }

      if (isGuestSession) {
        const guestCleared = countClearedLevels(progress);
        const guestStars = countTotalStars(progress);
        mergedMap.set('__guest__', {
          usernameKey: '__guest__',
          callsign: `${progress.callsign} (You)`,
          totalScore: progress.totalScore,
          bestWpm: progress.bestWpm,
          bestAccuracy: progress.bestAccuracy,
          bestStreak: progress.bestStreak,
          clearedCount: guestCleared,
          starsTotal: guestStars,
          rankRp: calculateRankRp(
            progress.totalScore,
            progress.bestWpm,
            progress.bestAccuracy,
            guestCleared,
          ),
          source: 'local',
        });
      }

      const sorted = Array.from(mergedMap.values()).sort((a, b) => b.rankRp - a.rankRp);
      setLeaderboard(sorted);
    } finally {
      setLeaderboardLoading(false);
    }
  }, [accounts, isGuestSession, progress, supabase]);

  useEffect(() => {
    if (activeModal === 'rivals') {
      void refreshLeaderboard();
    }
  }, [activeModal, refreshLeaderboard]);

  const loadInCompiler = useCallback((lang: LanguageId, code: string) => {
    setCompilerImport((prev) => ({
      lang,
      code,
      seq: (prev?.seq || 0) + 1,
    }));
    if (typeof document !== 'undefined') {
      document.getElementById('compiler-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const value: GameContextValue = {
    progress,
    isGuestSession,
    isLocked,
    activeModal,
    setActiveModal,
    typingState: engine.typingState,
    sessionPoints: engine.sessionPoints,
    liveWpm: engine.liveWpm,
    liveAccuracy: engine.liveAccuracy,
    lastCompletion: engine.lastCompletion,
    selectLanguage,
    selectLevel,
    retryLevel: engine.retryLevel,
    feedChars: engine.feedChars,
    handleKeyDown: engine.handleKeyDown,
    toggleSound,
    toggleTheme,
    resetProgress,
    loginAccount,
    signUpAccount,
    enterGuestMode,
    logoutAndLock,
    supabase,
    aiCoach,
    leaderboard,
    leaderboardLoading,
    refreshLeaderboard,
    compilerImport,
    loadInCompiler,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used inside GameProvider');
  }
  return ctx;
}
