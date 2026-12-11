import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  LanguageId,
  PlayerLeaderboardEntry,
  PlayerProgress,
  PracticeTrack,
  RunHistoryItem,
  TypingSkillLevel,
} from '../types/game';
import { QUESTION_BANK } from '../data/questionBank';
import { calculateRankRp, countClearedLevels, countTotalStars } from '../utils/formulas';
import {
  getAccountStorageKey,
  hashPasswordSecure,
  normalizeCallsign,
  toUsernameKey,
  verifyPasswordSecure,
} from '../utils/security';
import { useArcadeSynth } from '../hooks/useArcadeSynth';
import { useSupabaseSync } from '../hooks/useSupabaseSync';
import { useAiCoach } from '../hooks/useAiCoach';
import { useTypingEngine } from '../hooks/useTypingEngine';

const ACCOUNTS_STORAGE_KEY = 'syntax_rush_accounts_v1';
const ACTIVE_SESSION_KEY = 'syntax_rush_active_user_v1';
const THEME_OVERRIDE_KEY = 'syntax_rush_theme_override_v1';
const LEADERBOARD_CACHE_TTL_MS = 7 * 60 * 1000; // 7 minutes

function getSystemPrefersLight(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return !window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function loadThemeOverride(): 'light' | 'dark' | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(THEME_OVERRIDE_KEY);
    return raw === 'light' || raw === 'dark' ? raw : null;
  } catch {
    return null;
  }
}

export type ModalId =
  | null
  | 'gate'
  | 'profile'
  | 'skill'
  | 'map'
  | 'bank'
  | 'rivals'
  | 'supabase'
  | 'coach'
  | 'notes';

function createBlankProgress(callsign: string, passwordHash = ''): PlayerProgress {
  return {
    callsign,
    passwordHash,
    typingSkill: 'intermediate',
    soundEnabled: true,
    crtEnabled: getSystemPrefersLight(), // true = Light Ceramic Soft UI, false = Dark Obsidian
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
    topicUnlocked: { python: 0, javascript: 0, htmlcss: 0, c: 0, cpp: 0, java: 0 },
    topicStars: {
      python: Array(30).fill(0),
      javascript: Array(30).fill(0),
      htmlcss: Array(30).fill(0),
      c: Array(30).fill(0),
      cpp: Array(30).fill(0),
      java: Array(30).fill(0),
    },
    bankStars: {},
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
    topicUnlocked: {
      ...(base.topicUnlocked as Record<LanguageId, number>),
      ...(raw.topicUnlocked || {}),
    },
    topicStars: {
      python: ensureStars(raw.topicStars?.python),
      javascript: ensureStars(raw.topicStars?.javascript),
      htmlcss: ensureStars(raw.topicStars?.htmlcss),
      c: ensureStars(raw.topicStars?.c),
      cpp: ensureStars(raw.topicStars?.cpp),
      java: ensureStars(raw.topicStars?.java),
    },
    bankStars:
      raw.bankStars && typeof raw.bankStars === 'object' ? { ...raw.bankStars } : {},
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
  requiresAuth: boolean;
  accounts: Record<string, PlayerProgress>;
} {
  const accounts = loadAccountsRegistry();
  if (typeof window !== 'undefined') {
    const activeKey = window.localStorage.getItem(ACTIVE_SESSION_KEY);
    if (activeKey && accounts[activeKey]) {
      return {
        progress: accounts[activeKey],
        isGuestSession: false,
        requiresAuth: false,
        accounts,
      };
    }
  }
  return {
    progress: createBlankProgress('Guest Rookie', ''),
    isGuestSession: true,
    requiresAuth: true,
    accounts,
  };
}

interface GameContextValue {
  progress: PlayerProgress;
  isGuestSession: boolean;
  isLocked: boolean;
  activeModal: ModalId;
  setActiveModal: (modal: ModalId) => void;
  gateTab: 'login' | 'signup';
  setGateTab: (tab: 'login' | 'signup') => void;
  openAuthGate: (tab?: 'login' | 'signup') => void;
  setTypingSkill: (skill: TypingSkillLevel) => void;
  isLeetcodeLocked: boolean;
  notesLang: LanguageId;
  setNotesLang: (lang: LanguageId) => void;
  openNotes: (lang?: LanguageId) => void;
  typingState: ReturnType<typeof useTypingEngine>['typingState'];
  sessionPoints: number;
  liveWpm: number;
  liveAccuracy: number;
  lastCompletion: ReturnType<typeof useTypingEngine>['lastCompletion'];
  selectLanguage: (lang: LanguageId) => void;
  selectLevel: (lang: LanguageId, levelIndex: number, trackOverride?: PracticeTrack) => void;
  retryLevel: () => void;
  feedChars: (chars: string) => void;
  handleKeyDown: (key: string, preventDefault?: () => void) => void;
  toggleSound: () => void;
  toggleTheme: () => void;
  resetProgress: () => void;
  loginAccount: (callsign: string, secret: string) => Promise<{ ok: boolean; error?: string }>;
  signUpAccount: (callsign: string, secret: string) => Promise<{ ok: boolean; error?: string }>;
  completeOAuthLogin: () => Promise<{ ok: boolean; error?: string }>;
  enterGuestMode: () => void;
  logoutAndLock: () => void;
  supabase: ReturnType<typeof useSupabaseSync>;
  aiCoach: ReturnType<typeof useAiCoach>;
  leaderboard: PlayerLeaderboardEntry[];
  leaderboardLoading: boolean;
  refreshLeaderboard: (force?: boolean) => Promise<void>;
  compilerImport: { lang: LanguageId; code: string; seq: number } | null;
  loadInCompiler: (lang: LanguageId, code: string) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadInitialSession(), []);
  const [accounts, setAccounts] = useState<Record<string, PlayerProgress>>(initial.accounts);
  const [progress, setProgress] = useState<PlayerProgress>(initial.progress);
  const [isGuestSession, setIsGuestSession] = useState<boolean>(initial.isGuestSession);
  const [isLocked, setIsLocked] = useState<boolean>(initial.requiresAuth);
  const [activeModal, setActiveModal] = useState<ModalId>(initial.requiresAuth ? 'gate' : null);
  const [gateTab, setGateTab] = useState<'login' | 'signup'>(
    initial.requiresAuth && initial.isGuestSession ? 'signup' : 'login',
  );
  const [notesLang, setNotesLang] = useState<LanguageId>('python');
  const [leaderboard, setLeaderboard] = useState<PlayerLeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [authRefreshSeq, setAuthRefreshSeq] = useState(0);
  const [compilerImport, setCompilerImport] = useState<{
    lang: LanguageId;
    code: string;
    seq: number;
  } | null>(null);

  const supabase = useSupabaseSync();
  const {
    isConfigured: supabaseConfigured,
    config: supabaseConfig,
    upsertProfile: upsertSupabaseProfile,
    fetchAccountByKey: fetchSupabaseAccountByKey,
    fetchAccountByCallsign: fetchSupabaseAccount,
    fetchLeaderboard: fetchSupabaseLeaderboard,
  } = supabase;
  const supabaseConfigKey = supabaseConfigured
    ? `${supabaseConfig.url}|${supabaseConfig.anonKey}`
    : '';
  const cloudLeaderboardCacheRef = useRef<{
    entries: PlayerLeaderboardEntry[];
    fetchedAt: number;
  } | null>(null);
  const cloudCacheConfigKeyRef = useRef<string>(supabaseConfigKey);
  const cloudFetchPromiseRef = useRef<Promise<PlayerLeaderboardEntry[]> | null>(null);
  const autoRefreshTimerRef = useRef<number | null>(null);
  const refreshLeaderboardRef = useRef<(force?: boolean) => Promise<void>>(async () => {});
  const synth = useArcadeSynth(progress.soundEnabled);

  const [systemPrefersLight, setSystemPrefersLight] = useState<boolean>(() =>
    getSystemPrefersLight(),
  );
  const [themeOverride, setThemeOverride] = useState<'light' | 'dark' | null>(() =>
    loadThemeOverride(),
  );
  const isLightTheme = themeOverride === null ? systemPrefersLight : themeOverride === 'light';

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemPrefersLight(!e.matches);
    };
    setSystemPrefersLight(!mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    return () => {
      if (autoRefreshTimerRef.current !== null) {
        window.clearTimeout(autoRefreshTimerRef.current);
        autoRefreshTimerRef.current = null;
      }
    };
  }, []);

  // Apply Light Ceramic (:root) vs Dark Obsidian (.dark-neu)
  useEffect(() => {
    const root = document.documentElement;
    if (isLightTheme) {
      root.classList.remove('dark-neu');
    } else {
      root.classList.add('dark-neu');
    }
  }, [isLightTheme]);

  const persistProgress = useCallback(
    (nextProgress: PlayerProgress, guest: boolean) => {
      setProgress(nextProgress);
      if (guest) return;

      const key = getAccountStorageKey(nextProgress);
      if (!key) return;
      setAccounts((prev) => {
        const updated = { ...prev, [key]: nextProgress };
        saveAccountsRegistry(updated);
        return updated;
      });
      void upsertSupabaseProfile(nextProgress);
    },
    [upsertSupabaseProfile],
  );

  const handleCompleteRound = useCallback(
    (result: {
      track: PracticeTrack;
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
        const isBank = result.track === 'bank';
        const isTopics = result.track === 'topics';

        const prevLeetStars = prev.stars[result.lang] || Array(30).fill(0);
        const nextLeetStars = [...prevLeetStars];
        if (!isBank && !isTopics) {
          nextLeetStars[result.levelIndex] = Math.max(
            nextLeetStars[result.levelIndex] || 0,
            result.stars,
          );
        }

        const prevTopicStars = prev.topicStars?.[result.lang] || Array(30).fill(0);
        const nextTopicStars = [...prevTopicStars];
        if (isTopics) {
          nextTopicStars[result.levelIndex] = Math.max(
            nextTopicStars[result.levelIndex] || 0,
            result.stars,
          );
        }

        const nextUnlockedVal =
          !isBank && !isTopics
            ? Math.min(29, Math.max(prev.unlocked[result.lang] || 0, result.levelIndex + 1))
            : prev.unlocked[result.lang] || 0;

        const nextTopicUnlockedVal = isTopics
          ? Math.min(29, Math.max(prev.topicUnlocked?.[result.lang] || 0, result.levelIndex + 1))
          : prev.topicUnlocked?.[result.lang] || 0;

        const nextBankStars = { ...(prev.bankStars || {}) };
        if (isBank) {
          const bankItem = QUESTION_BANK[result.lang]?.[result.levelIndex];
          if (bankItem) {
            nextBankStars[bankItem.id] = Math.max(
              nextBankStars[bankItem.id] || 0,
              result.stars,
            );
          }
        }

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
            [result.lang]: nextLeetStars,
          },
          topicUnlocked: {
            ...(prev.topicUnlocked || { python: 0, javascript: 0, htmlcss: 0, c: 0, cpp: 0, java: 0 }),
            [result.lang]: nextTopicUnlockedVal,
          },
          topicStars: {
            ...(prev.topicStars || {
              python: Array(30).fill(0),
              javascript: Array(30).fill(0),
              htmlcss: Array(30).fill(0),
              c: Array(30).fill(0),
              cpp: Array(30).fill(0),
              java: Array(30).fill(0),
            }),
            [result.lang]: nextTopicStars,
          },
          bankStars: nextBankStars,
          runHistory: nextHistory,
        };

        if (!isGuestSession) {
          const key = getAccountStorageKey(updated);
          if (key) {
            setAccounts((accPrev) => {
              const nextAccounts = { ...accPrev, [key]: updated };
              saveAccountsRegistry(nextAccounts);
              return nextAccounts;
            });
            void upsertSupabaseProfile(updated);
          }
        }
        return updated;
      });
    },
    [isGuestSession, upsertSupabaseProfile],
  );

  const engine = useTypingEngine({
    initialTrack: 'topics',
    initialLang: 'python',
    initialLevelIndex: initial.progress.topicUnlocked?.python || 0,
    playerCallsign: progress.callsign,
    typingSkill: progress.typingSkill ?? 'intermediate',
    playKeyHit: synth.playKeyHit,
    playTypoBuzz: synth.playTypoBuzz,
    playVictoryArpeggio: synth.playVictoryArpeggio,
    playTimeoutAlarm: synth.playTimeoutAlarm,
    onCompleteRound: handleCompleteRound,
  });

  const aiCoach = useAiCoach(progress.runHistory, engine.typingState.lang);

  const isLeetcodeLocked = (progress.typingSkill ?? 'intermediate') === 'rookie';

  const selectLanguage = useCallback(
    (lang: LanguageId) => {
      const curTrack =
        isLeetcodeLocked && engine.typingState.track !== 'topics'
          ? 'topics'
          : engine.typingState.track;
      if (curTrack === 'bank') {
        engine.loadLevel(lang, 0, undefined, 'bank');
        return;
      }
      if (curTrack === 'topics') {
        const targetIndex = Math.min(29, progress.topicUnlocked?.[lang] || 0);
        engine.loadLevel(lang, targetIndex, undefined, 'topics');
        return;
      }
      const targetIndex = Math.min(29, progress.unlocked[lang] || 0);
      engine.loadLevel(lang, targetIndex, undefined, 'leetcode');
    },
    [engine, isLeetcodeLocked, progress.topicUnlocked, progress.unlocked],
  );

  const selectLevel = useCallback(
    (lang: LanguageId, levelIndex: number, trackOverride?: PracticeTrack) => {
      const targetTrack = trackOverride ?? engine.typingState.track;
      if (isLeetcodeLocked && targetTrack !== 'topics') {
        setActiveModal('profile');
        return;
      }
      engine.loadLevel(lang, levelIndex, undefined, trackOverride);
    },
    [engine, isLeetcodeLocked],
  );

  const toggleSound = useCallback(() => {
    const next = { ...progress, soundEnabled: !progress.soundEnabled };
    persistProgress(next, isGuestSession);
  }, [isGuestSession, persistProgress, progress]);

  const toggleTheme = useCallback(() => {
    const nextLight = !isLightTheme;
    const nextOverride: 'light' | 'dark' = nextLight ? 'light' : 'dark';
    setThemeOverride(nextOverride);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_OVERRIDE_KEY, nextOverride);
    }
    const next = { ...progress, crtEnabled: nextLight };
    persistProgress(next, isGuestSession);
  }, [isGuestSession, isLightTheme, persistProgress, progress]);

  const resetProgress = useCallback(() => {
    const fresh = createBlankProgress(progress.callsign, progress.passwordHash);
    fresh.soundEnabled = progress.soundEnabled;
    fresh.crtEnabled = progress.crtEnabled;
    fresh.typingSkill = progress.typingSkill ?? 'intermediate';
    persistProgress(fresh, isGuestSession);
    engine.loadLevel(engine.typingState.lang, 0, fresh.callsign);
  }, [
    engine,
    isGuestSession,
    persistProgress,
    progress.callsign,
    progress.crtEnabled,
    progress.passwordHash,
    progress.soundEnabled,
    progress.typingSkill,
  ]);

  const setTypingSkill = useCallback(
    (skill: TypingSkillLevel) => {
      const next = { ...progress, typingSkill: skill };
      persistProgress(next, isGuestSession);
      if (skill === 'rookie' && engine.typingState.track !== 'topics') {
        const activeLang = engine.typingState.lang;
        const topicIdx = Math.min(29, progress.topicUnlocked?.[activeLang] || 0);
        engine.loadLevel(activeLang, topicIdx, undefined, 'topics');
        return;
      }
      if (engine.typingState.startTimeMs !== null) {
        engine.retryLevel();
      }
    },
    [engine, isGuestSession, persistProgress, progress],
  );

  const openAuthGate = useCallback((tab: 'login' | 'signup' = 'login') => {
    setGateTab(tab);
    setActiveModal('gate');
  }, []);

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

      if (supabaseConfigured) {
        const cloudRow = await fetchSupabaseAccount(callsign);
        if (cloudRow) {
          return { ok: false, error: 'That Coder Name is already claimed in Cloud.' };
        }
      }

      const passwordHash = await hashPasswordSecure(secret);
      const fresh: PlayerProgress = {
        ...createBlankProgress(callsign, passwordHash),
        authProvider: 'local',
        soundEnabled: progress.soundEnabled,
        crtEnabled: progress.crtEnabled,
      };

      const nextAccounts = { ...accounts, [key]: fresh };
      setAccounts(nextAccounts);
      saveAccountsRegistry(nextAccounts);
      window.localStorage.setItem(ACTIVE_SESSION_KEY, key);

      if (supabaseConfigured) {
        await upsertSupabaseProfile(fresh);
      }

      setProgress(fresh);
      setIsGuestSession(false);
      setIsLocked(false);
      setActiveModal('skill');
      engine.loadLevel('python', 0, fresh.callsign, 'topics');
      setAuthRefreshSeq((n) => n + 1);

      return { ok: true };
    },
    [
      accounts,
      engine,
      fetchSupabaseAccount,
      progress.crtEnabled,
      progress.soundEnabled,
      supabaseConfigured,
      upsertSupabaseProfile,
    ],
  );

  const loginAccount = useCallback(
    async (rawCallsign: string, secret: string): Promise<{ ok: boolean; error?: string }> => {
      const callsign = normalizeCallsign(rawCallsign);
      const key = toUsernameKey(callsign);
      if (!key) {
        return { ok: false, error: 'Enter a valid Coder Name.' };
      }

      let found = accounts[key] || null;
      if (!found && supabaseConfigured) {
        const cloudRow = await fetchSupabaseAccount(callsign);
        if (cloudRow) {
          const restored: PlayerProgress =
            cloudRow.progress_json && cloudRow.progress_json.callsign
              ? normalizeProgress({ ...cloudRow.progress_json, passwordHash: cloudRow.password_hash })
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

      const validPassword = await verifyPasswordSecure(found.callsign, secret, found.passwordHash);
      if (!validPassword) {
        return { ok: false, error: 'Incorrect Password / PIN for this Coder Name.' };
      }

      if (!found.passwordHash.startsWith('scrypt$') && !found.passwordHash.startsWith('pbkdf2$')) {
        try {
          found = { ...found, passwordHash: await hashPasswordSecure(secret) };
          if (supabaseConfigured) {
            void upsertSupabaseProfile(found);
          }
        } catch {
          // Keep legacy hash if upgrade fails
        }
      }

      const nextAccounts = { ...accounts, [key]: found };
      setAccounts(nextAccounts);
      saveAccountsRegistry(nextAccounts);
      window.localStorage.setItem(ACTIVE_SESSION_KEY, key);

      setProgress(found);
      setIsGuestSession(false);
      setIsLocked(false);
      setActiveModal(null);
      const activeLang = engine.typingState.lang;
      const isFoundRookie = (found.typingSkill ?? 'intermediate') === 'rookie';
      const activeTrack =
        isFoundRookie && engine.typingState.track !== 'topics'
          ? 'topics'
          : engine.typingState.track;
      const startIdx =
        activeTrack === 'bank'
          ? 0
          : activeTrack === 'topics'
            ? found.topicUnlocked?.[activeLang] || 0
            : found.unlocked[activeLang] || 0;
      engine.loadLevel(activeLang, startIdx, found.callsign, activeTrack);
      setAuthRefreshSeq((n) => n + 1);

      return { ok: true };
    },
    [accounts, engine, fetchSupabaseAccount, supabaseConfigured, upsertSupabaseProfile],
  );

  const completeOAuthLogin = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const statusRes = await fetch('/api/auth/status', { credentials: 'include' });
      if (!statusRes.ok) {
        return { ok: false, error: 'Unable to verify OAuth session.' };
      }
      const statusData = (await statusRes.json()) as {
        connected?: boolean;
        user?: {
          provider: 'google' | 'github';
          providerId: string;
          callsign: string;
          email: string;
        } | null;
      };
      if (!statusData.connected || !statusData.user) {
        return { ok: false, error: 'OAuth sign-in was not completed.' };
      }

      const oauthUser = statusData.user;
      const oauthKey = `${oauthUser.provider}_${oauthUser.providerId}`
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '');

      let found = accounts[oauthKey] || null;
      let isNewAccount = false;

      if (!found && supabaseConfigured) {
        const cloudRow = await fetchSupabaseAccountByKey(oauthKey);
        if (cloudRow) {
          found =
            cloudRow.progress_json && cloudRow.progress_json.callsign
              ? normalizeProgress({
                  ...cloudRow.progress_json,
                  authProvider: oauthUser.provider,
                  oauthKey,
                  email: oauthUser.email || cloudRow.progress_json.email,
                })
              : {
                  ...createBlankProgress(cloudRow.callsign, cloudRow.password_hash),
                  authProvider: oauthUser.provider,
                  oauthKey,
                  email: oauthUser.email,
                  totalScore: cloudRow.total_score,
                  bestWpm: cloudRow.best_wpm,
                  bestAccuracy: cloudRow.best_accuracy,
                  bestStreak: cloudRow.best_streak,
                };
        }
      }

      if (!found) {
        isNewAccount = true;
        const safeCallsign = normalizeCallsign(oauthUser.callsign) || 'Coder';
        found = {
          ...createBlankProgress(safeCallsign, ''),
          authProvider: oauthUser.provider,
          oauthKey,
          email: oauthUser.email,
          soundEnabled: progress.soundEnabled,
          crtEnabled: progress.crtEnabled,
        };
        if (supabaseConfigured) {
          await upsertSupabaseProfile(found);
        }
      }

      const nextAccounts = { ...accounts, [oauthKey]: found };
      setAccounts(nextAccounts);
      saveAccountsRegistry(nextAccounts);
      window.localStorage.setItem(ACTIVE_SESSION_KEY, oauthKey);

      setProgress(found);
      setIsGuestSession(false);
      setIsLocked(false);
      setActiveModal(isNewAccount ? 'skill' : null);

      const activeLang = isNewAccount ? 'python' : engine.typingState.lang;
      const isFoundRookie = (found.typingSkill ?? 'intermediate') === 'rookie';
      const activeTrack =
        isNewAccount || (isFoundRookie && engine.typingState.track !== 'topics')
          ? 'topics'
          : engine.typingState.track;
      const startIdx = isNewAccount
        ? 0
        : activeTrack === 'bank'
          ? 0
          : activeTrack === 'topics'
            ? found.topicUnlocked?.[activeLang] || 0
            : found.unlocked[activeLang] || 0;
      engine.loadLevel(activeLang, startIdx, found.callsign, activeTrack);
      setAuthRefreshSeq((n) => n + 1);

      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'OAuth login failed.',
      };
    }
  }, [
    accounts,
    engine,
    fetchSupabaseAccountByKey,
    progress.crtEnabled,
    progress.soundEnabled,
    supabaseConfigured,
    upsertSupabaseProfile,
  ]);

  const enterGuestMode = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    const guestProfile = createBlankProgress('Guest Rookie', '');
    guestProfile.soundEnabled = progress.soundEnabled;
    guestProfile.crtEnabled = progress.crtEnabled;
    setProgress(guestProfile);
    setIsGuestSession(true);
    setIsLocked(false);
    setActiveModal(null);
    engine.loadLevel('python', 0, guestProfile.callsign, 'topics');
  }, [engine, progress.crtEnabled, progress.soundEnabled]);

  const logoutAndLock = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_SESSION_KEY);
    void fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setProgress((prev) => {
      const guest = createBlankProgress('Guest Rookie', '');
      guest.soundEnabled = prev.soundEnabled;
      guest.crtEnabled = prev.crtEnabled;
      return guest;
    });
    setIsGuestSession(true);
    setIsLocked(true);
    setGateTab('login');
    setActiveModal('gate');
  }, []);

  const scheduleNextAutoRefresh = useCallback(() => {
    if (autoRefreshTimerRef.current !== null) {
      window.clearTimeout(autoRefreshTimerRef.current);
      autoRefreshTimerRef.current = null;
    }
    if (!supabaseConfigured) return;
    autoRefreshTimerRef.current = window.setTimeout(() => {
      autoRefreshTimerRef.current = null;
      void refreshLeaderboardRef.current(true);
    }, LEADERBOARD_CACHE_TTL_MS);
  }, [supabaseConfigured]);

  const refreshLeaderboard = useCallback(
    async (force = false) => {
      if (cloudCacheConfigKeyRef.current !== supabaseConfigKey) {
        cloudCacheConfigKeyRef.current = supabaseConfigKey;
        cloudLeaderboardCacheRef.current = null;
        cloudFetchPromiseRef.current = null;
        if (autoRefreshTimerRef.current !== null) {
          window.clearTimeout(autoRefreshTimerRef.current);
          autoRefreshTimerRef.current = null;
        }
      }

      const cached = cloudLeaderboardCacheRef.current;
      const isCacheFresh =
        cached !== null && Date.now() - cached.fetchedAt < LEADERBOARD_CACHE_TTL_MS;
      const needsCloudFetch = supabaseConfigured && (force || !isCacheFresh);

      if (needsCloudFetch) {
        setLeaderboardLoading(true);
      }

      try {
        const localEntries: PlayerLeaderboardEntry[] = Object.entries(accounts).map(
          ([key, acc]) => {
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
          },
        );

        const mergedMap = new Map<string, PlayerLeaderboardEntry>();
        localEntries.forEach((entry) => mergedMap.set(entry.usernameKey, entry));

        if (supabaseConfigured) {
          let cloudEntries: PlayerLeaderboardEntry[];
          if (needsCloudFetch) {
            if (!cloudFetchPromiseRef.current || force) {
              const fetchPromise = fetchSupabaseLeaderboard().finally(() => {
                if (cloudFetchPromiseRef.current === fetchPromise) {
                  cloudFetchPromiseRef.current = null;
                }
              });
              cloudFetchPromiseRef.current = fetchPromise;
            }
            cloudEntries = await cloudFetchPromiseRef.current;
            cloudLeaderboardCacheRef.current = {
              entries: cloudEntries,
              fetchedAt: Date.now(),
            };
            scheduleNextAutoRefresh();
          } else {
            cloudEntries = cached!.entries;
          }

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
        if (needsCloudFetch) {
          setLeaderboardLoading(false);
        }
      }
    },
    [
      accounts,
      fetchSupabaseLeaderboard,
      isGuestSession,
      progress,
      scheduleNextAutoRefresh,
      supabaseConfigKey,
      supabaseConfigured,
    ],
  );

  refreshLeaderboardRef.current = refreshLeaderboard;

  useEffect(() => {
    if (activeModal === 'rivals') {
      void refreshLeaderboardRef.current(true);
    }
  }, [activeModal, supabaseConfigured]);

  useEffect(() => {
    if (authRefreshSeq > 0) {
      void refreshLeaderboardRef.current(true);
    }
  }, [authRefreshSeq]);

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

  const openNotes = useCallback(
    (lang?: LanguageId) => {
      setNotesLang(lang ?? engine.typingState.lang);
      setActiveModal('notes');
    },
    [engine.typingState.lang],
  );

  const effectiveProgress = useMemo(
    () => ({ ...progress, crtEnabled: isLightTheme }),
    [isLightTheme, progress],
  );

  const value: GameContextValue = {
    progress: effectiveProgress,
    isGuestSession,
    isLocked,
    activeModal,
    setActiveModal,
    gateTab,
    setGateTab,
    openAuthGate,
    setTypingSkill,
    isLeetcodeLocked,
    notesLang,
    setNotesLang,
    openNotes,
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
    completeOAuthLogin,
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
