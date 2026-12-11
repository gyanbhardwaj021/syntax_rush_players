import { useCallback, useEffect, useMemo, useState } from 'react';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PlayerLeaderboardEntry, PlayerProgress } from '../types/game';
import { calculateRankRp, countClearedLevels, countTotalStars } from '../utils/formulas';
import { getAccountStorageKey, toUsernameKey } from '../utils/security';

const SUPABASE_CONFIG_STORAGE = 'syntax_rush_supabase_cfg_v1';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseRow {
  username_key: string;
  callsign: string;
  password_hash: string;
  total_score: number;
  best_wpm: number;
  best_accuracy: number;
  best_streak: number;
  cleared_count: number;
  stars_total: number;
  rank_rp: number;
  progress_json: PlayerProgress;
  updated_at?: string;
}

export type SupabaseSource = 'env' | 'local' | 'none';

function getClientEnvConfig(): SupabaseConfig {
  const envUrl = ((import.meta.env.VITE_SUPABASE_URL as string | undefined) || '').trim();
  const envKey = ((import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || '').trim();
  return { url: envUrl.replace(/\/+$/, ''), anonKey: envKey };
}

function loadInitialConfig(): { config: SupabaseConfig; source: SupabaseSource } {
  const envCfg = getClientEnvConfig();
  if (typeof window === 'undefined') {
    return {
      config: envCfg,
      source: envCfg.url && envCfg.anonKey ? 'env' : 'none',
    };
  }

  try {
    const raw = window.localStorage.getItem(SUPABASE_CONFIG_STORAGE);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      const localUrl = (parsed.url || '').trim().replace(/\/+$/, '');
      const localKey = (parsed.anonKey || '').trim();
      if (localUrl && localKey) {
        return { config: { url: localUrl, anonKey: localKey }, source: 'local' };
      }
    }
  } catch {
    // Fallback to Vite env
  }

  if (envCfg.url && envCfg.anonKey) {
    return { config: envCfg, source: 'env' };
  }

  return { config: { url: '', anonKey: '' }, source: 'none' };
}

export function useSupabaseSync() {
  const initial = useMemo(() => loadInitialConfig(), []);
  const [config, setConfig] = useState<SupabaseConfig>(initial.config);
  const [configSource, setConfigSource] = useState<SupabaseSource>(initial.source);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const isConfigured = Boolean(config.url && config.anonKey);

  // Hydrate from server/Vercel /api/config if client env and localStorage are empty
  useEffect(() => {
    if (isConfigured) return;
    let cancelled = false;

    void fetch('/api/config')
      .then(async (res) => {
        if (!res.ok) return null;
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) return null;
        const text = await res.text();
        return JSON.parse(text) as { supabaseUrl?: string; supabaseAnonKey?: string };
      })
      .then((data: { supabaseUrl?: string; supabaseAnonKey?: string } | null) => {
        if (cancelled || !data) return;
        const url = (data.supabaseUrl || '').trim().replace(/\/+$/, '');
        const anonKey = (data.supabaseAnonKey || '').trim();
        if (url && anonKey) {
          setConfig({ url, anonKey });
          setConfigSource('env');
        }
      })
      .catch(() => {
        // Offline or static preview without /api/config
      });

    return () => {
      cancelled = true;
    };
  }, [isConfigured]);

  const client: SupabaseClient | null = useMemo(() => {
    if (!config.url || !config.anonKey) return null;
    try {
      return createClient(config.url, config.anonKey, {
        auth: { persistSession: false },
      });
    } catch {
      return null;
    }
  }, [config.url, config.anonKey]);

  const saveConfig = useCallback((next: SupabaseConfig) => {
    const cleaned = {
      url: next.url.trim().replace(/\/+$/, ''),
      anonKey: next.anonKey.trim(),
    };
    setConfig(cleaned);
    setSyncError(null);
    if (typeof window !== 'undefined') {
      if (cleaned.url && cleaned.anonKey) {
        window.localStorage.setItem(SUPABASE_CONFIG_STORAGE, JSON.stringify(cleaned));
        setConfigSource('local');
      } else {
        window.localStorage.removeItem(SUPABASE_CONFIG_STORAGE);
        const envCfg = getClientEnvConfig();
        if (envCfg.url && envCfg.anonKey) {
          setConfig(envCfg);
          setConfigSource('env');
        } else {
          setConfigSource('none');
        }
      }
    }
  }, []);

  const clearConfig = useCallback(() => {
    saveConfig({ url: '', anonKey: '' });
    setLastSyncAt(null);
  }, [saveConfig]);

  const upsertProfile = useCallback(
    async (progress: PlayerProgress): Promise<boolean> => {
      if (!client) return false;
      const usernameKey = getAccountStorageKey(progress);
      if (!usernameKey) return false;

      setSyncing(true);
      setSyncError(null);

      try {
        const clearedCount = countClearedLevels(progress);
        const starsTotal = countTotalStars(progress);
        const rankRp = calculateRankRp(
          progress.totalScore,
          progress.bestWpm,
          progress.bestAccuracy,
          clearedCount,
        );

        const safeProgressJson: PlayerProgress = {
          ...progress,
          passwordHash: '',
        };

        const row: SupabaseRow = {
          username_key: usernameKey,
          callsign: progress.callsign,
          password_hash: progress.passwordHash,
          total_score: Math.round(progress.totalScore),
          best_wpm: Number(progress.bestWpm.toFixed(1)),
          best_accuracy: Number(progress.bestAccuracy.toFixed(1)),
          best_streak: progress.bestStreak,
          cleared_count: clearedCount,
          stars_total: starsTotal,
          rank_rp: rankRp,
          progress_json: safeProgressJson,
          updated_at: new Date().toISOString(),
        };

        const { error } = await client
          .from('syntax_rush_players')
          .upsert(row, { onConflict: 'username_key' });

        if (error) {
          setSyncError(error.message);
          return false;
        }

        setLastSyncAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        return true;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Cloud sync failed');
        return false;
      } finally {
        setSyncing(false);
      }
    },
    [client],
  );

  const fetchAccountByKey = useCallback(
    async (usernameKey: string): Promise<SupabaseRow | null> => {
      if (!client || !usernameKey) return null;

      try {
        const { data, error } = await client
          .from('syntax_rush_players')
          .select('*')
          .eq('username_key', usernameKey)
          .maybeSingle();

        if (error) {
          setSyncError(error.message);
          return null;
        }
        return (data as SupabaseRow | null) ?? null;
      } catch (err) {
        setSyncError(err instanceof Error ? err.message : 'Lookup failed');
        return null;
      }
    },
    [client],
  );

  const fetchAccountByCallsign = useCallback(
    async (callsign: string): Promise<SupabaseRow | null> => {
      const usernameKey = toUsernameKey(callsign);
      return fetchAccountByKey(usernameKey);
    },
    [fetchAccountByKey],
  );

  const fetchLeaderboard = useCallback(async (): Promise<PlayerLeaderboardEntry[]> => {
    if (!client) return [];

    try {
      const { data, error } = await client
        .from('syntax_rush_players')
        .select(
          'username_key, callsign, total_score, best_wpm, best_accuracy, best_streak, cleared_count, stars_total, rank_rp, updated_at',
        )
        .order('rank_rp', { ascending: false })
        .limit(50);

      if (error) {
        setSyncError(error.message);
        return [];
      }

      return ((data as SupabaseRow[]) || []).map((row) => ({
        usernameKey: row.username_key,
        callsign: row.callsign,
        totalScore: Number(row.total_score || 0),
        bestWpm: Number(row.best_wpm || 0),
        bestAccuracy: Number(row.best_accuracy || 100),
        bestStreak: Number(row.best_streak || 0),
        clearedCount: Number(row.cleared_count || 0),
        starsTotal: Number(row.stars_total || 0),
        rankRp: Number(row.rank_rp || 0),
        source: 'cloud' as const,
        updatedAt: row.updated_at,
      }));
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to load cloud rivals');
      return [];
    }
  }, [client]);

  useEffect(() => {
    if (!isConfigured) {
      setSyncError(null);
    }
  }, [isConfigured]);

  return useMemo(
    () => ({
      config,
      configSource,
      isConfigured,
      syncing,
      lastSyncAt,
      syncError,
      saveConfig,
      clearConfig,
      upsertProfile,
      fetchAccountByKey,
      fetchAccountByCallsign,
      fetchLeaderboard,
    }),
    [
      config,
      configSource,
      isConfigured,
      syncing,
      lastSyncAt,
      syncError,
      saveConfig,
      clearConfig,
      upsertProfile,
      fetchAccountByKey,
      fetchAccountByCallsign,
      fetchLeaderboard,
    ],
  );
}
