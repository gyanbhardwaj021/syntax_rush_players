export type LanguageId = 'python' | 'javascript' | 'htmlcss' | 'c' | 'cpp' | 'java';

export type DifficultyTier = 'Easy' | 'Moderate' | 'Hard';

export type PracticeTrack = 'leetcode' | 'topics' | 'bank';

export type TypingSkillLevel = 'rookie' | 'intermediate' | 'pro';

export interface CampaignLevel {
  index: number;
  title: string;
  prompt: string;
  sampleCase: string;
  code: string;
  tier: DifficultyTier;
  timeLimitSec: 45 | 40 | 35;
}

export interface QuestionBankEntry extends CampaignLevel {
  id: string;
  lcNumber: string;
  category: string;
  driverCode: string;
  concept: string;
  syntaxRule: string;
}

export interface TopicKnowledgeEntry {
  concept: string;
  syntaxRule: string;
  targetPattern: string;
}

export interface RunHistoryItem {
  mode: 'PYTHON' | 'JAVASCRIPT' | 'HTMLCSS' | 'C' | 'CPP' | 'JAVA';
  title: string;
  wpm: number;
  acc: number;
  errors: number;
  mistakes: Record<string, number>;
  streak: number;
  pts: number;
  at: string;
}

export interface PlayerProgress {
  callsign: string;
  passwordHash: string;
  authProvider?: 'local' | 'google' | 'github';
  oauthKey?: string;
  email?: string;
  typingSkill?: TypingSkillLevel;
  soundEnabled: boolean;
  crtEnabled: boolean; // true = Light Ceramic Soft UI, false = Dark Obsidian
  totalScore: number;
  bestWpm: number;
  bestAccuracy: number;
  bestStreak: number;
  unlocked: Record<LanguageId, number>;
  stars: Record<LanguageId, number[]>;
  topicUnlocked?: Record<LanguageId, number>;
  topicStars?: Record<LanguageId, number[]>;
  bankStars?: Record<string, number>;
  runHistory: RunHistoryItem[];
}

export interface TypingState {
  track: PracticeTrack;
  lang: LanguageId;
  levelIndex: number;
  targetCode: string;
  snippetTitle: string;
  charIndex: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  errors: number;
  streak: number;
  bestSessionStreak: number;
  startTimeMs: number | null;
  elapsedSeconds: number;
  timeLimitSec: number;
  timeRemainingSec: number;
  timedOut: boolean;
  completed: boolean;
  errorFlashIndex: number;
  roundMistakes: Record<string, number>;
}

export type RankTier = 'S' | 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C';

export interface PlayerLeaderboardEntry {
  usernameKey: string;
  callsign: string;
  totalScore: number;
  bestWpm: number;
  bestAccuracy: number;
  bestStreak: number;
  clearedCount: number;
  starsTotal: number;
  rankRp: number;
  source: 'cloud' | 'local';
  updatedAt?: string;
}

export type CoachLanguage = 'both' | 'en' | 'hinglish';

export interface CoachQaTurn {
  id: string;
  question: string;
  english: string;
  hinglish: string;
  createdAt: string;
}

export interface CoachInsight {
  ready: boolean;
  roundsCompleted: number;
  minRounds: number;
  avgWpm: number;
  avgAccuracy: number;
  wpmDelta: number;
  topMistakes: Array<{ key: string; count: number }>;
  headline: string;
  speedTip: string;
  accuracyTip: string;
  streakTip: string;
  aiEnhanced: boolean;
  aiEnglish?: string;
  aiHinglish?: string;
  aiSummary?: string;
  aiError?: string;
}
