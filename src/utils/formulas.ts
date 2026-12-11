import type {
  LanguageId,
  PlayerProgress,
  PracticeTrack,
  RankTier,
  TypingSkillLevel,
} from '../types/game';

export const TYPING_SKILL_STAGES: Array<{
  id: TypingSkillLevel;
  label: string;
  tagline: string;
  timerRule: string;
}> = [
  {
    id: 'rookie',
    label: 'Rookie',
    tagline: 'New to code typing',
    timerRule: 'No countdown timer even in Topics — learn syntax stress-free.',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    tagline: 'Comfortable with basics',
    timerRule: 'Countdown timer active in Topics · Untimed in LeetCode & Q-Bank.',
  },
  {
    id: 'pro',
    label: 'Pro',
    tagline: 'Speed-focused developer',
    timerRule: 'Countdown timer always active across Topics, LeetCode & Q-Bank.',
  },
];

export function isTimerEnabledForTrack(
  skill: TypingSkillLevel | undefined,
  track: PracticeTrack,
): boolean {
  const stage = skill ?? 'intermediate';
  if (stage === 'rookie') return false;
  if (stage === 'pro') return true;
  return track === 'topics';
}

export function calculateLiveWpm(correctKeystrokes: number, elapsedSeconds: number): number {
  if (correctKeystrokes <= 0) return 0;
  const raw = (correctKeystrokes / (5 * Math.max(0.15, elapsedSeconds))) * 60;
  return Math.round(raw * 10) / 10;
}

export function calculateAccuracy(totalKeystrokes: number, errors: number): number {
  if (totalKeystrokes <= 0) return 100;
  const raw = ((totalKeystrokes - errors) / totalKeystrokes) * 100;
  return Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
}

export function getStreakMultiplier(streak: number): 1 | 2 | 3 | 4 {
  if (streak >= 40) return 4;
  if (streak >= 25) return 3;
  if (streak >= 10) return 2;
  return 1;
}

export function calculateKeystrokePoints(streak: number): number {
  return 10 * getStreakMultiplier(streak);
}

export function calculateCompletionBonus(timeRemainingSec: number): number {
  return 150 + Math.round(Math.max(0, timeRemainingSec) * 15);
}

export function calculateStars(accuracy: number, wpm: number): 1 | 2 | 3 {
  if (accuracy >= 96 && wpm >= 26) return 3;
  if (accuracy >= 88 && wpm >= 16) return 2;
  return 1;
}

export function countClearedLevels(progress: PlayerProgress): number {
  const langs: LanguageId[] = ['python', 'c', 'cpp', 'java', 'javascript', 'htmlcss'];
  return langs.reduce(
    (sum, lang) =>
      sum +
      (progress.stars[lang]?.filter((s) => s > 0).length ?? 0) +
      (progress.topicStars?.[lang]?.filter((s) => s > 0).length ?? 0),
    0,
  );
}

export function countTotalStars(progress: PlayerProgress): number {
  const langs: LanguageId[] = ['python', 'c', 'cpp', 'java', 'javascript', 'htmlcss'];
  return langs.reduce(
    (sum, lang) =>
      sum +
      (progress.stars[lang]?.reduce((acc, s) => acc + s, 0) ?? 0) +
      (progress.topicStars?.[lang]?.reduce((acc, s) => acc + s, 0) ?? 0),
    0,
  );
}

export function calculateRankRp(
  totalScore: number,
  bestWpm: number,
  bestAccuracy: number,
  clearedCount: number,
): number {
  return Math.round(totalScore + bestWpm * 18 + bestAccuracy * 8 + clearedCount * 120);
}

export const RANK_TIER_GUIDE: Array<{
  tier: RankTier;
  label: string;
  minAcc: number;
  minWpm: number;
}> = [
  { tier: 'S', label: 'Grandmaster', minAcc: 97, minWpm: 52 },
  { tier: 'A+', label: 'Elite', minAcc: 95, minWpm: 42 },
  { tier: 'A', label: 'Pro', minAcc: 92, minWpm: 34 },
  { tier: 'B+', label: 'Senior', minAcc: 88, minWpm: 26 },
  { tier: 'B', label: 'Builder', minAcc: 84, minWpm: 18 },
  { tier: 'C+', label: 'Apprentice', minAcc: 78, minWpm: 10 },
  { tier: 'C', label: 'Rookie', minAcc: 0, minWpm: 0 },
];

export function getRankTier(bestAccuracy: number, bestWpm: number): RankTier {
  if (bestAccuracy >= 97 && bestWpm >= 52) return 'S';
  if (bestAccuracy >= 95 && bestWpm >= 42) return 'A+';
  if (bestAccuracy >= 92 && bestWpm >= 34) return 'A';
  if (bestAccuracy >= 88 && bestWpm >= 26) return 'B+';
  if (bestAccuracy >= 84 && bestWpm >= 18) return 'B';
  if (bestAccuracy >= 78 && bestWpm >= 10) return 'C+';
  return 'C';
}

export function getRankTierColor(tier: RankTier): string {
  switch (tier) {
    case 'S':
      return 'var(--amber-warn)';
    case 'A+':
    case 'A':
      return 'var(--accent-primary)';
    case 'B+':
    case 'B':
      return 'var(--cyber-cyan)';
    case 'C+':
      return 'var(--neon-green)';
    case 'C':
    default:
      return 'var(--text-muted)';
  }
}

export function formatMistakeKeyLabel(expectedChar: string): string {
  if (expectedChar === ' ') return 'Space';
  if (expectedChar === '\n') return 'Enter';
  if (expectedChar === '\t') return 'Tab';
  return expectedChar;
}
