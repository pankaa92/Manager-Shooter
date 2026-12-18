export type ManagerGender = 'male' | 'female' | 'neutral';

export type DifficultyLevel = 'intern' | 'senior' | 'vp';

export type GamePhase = 'SETUP' | 'PLAYING' | 'RESULTS';

export type CaricatureMood = 'smug' | 'nervous' | 'shocked' | 'dizzy';

export interface ManagerAppearance {
  gender: ManagerGender;
  hairStyle: 'pompadour' | 'spiky' | 'bob' | 'ponytail' | 'undercut' | 'wavy';
  hairColor: string;
  skinTone: string;
  suitColor: string;
  tieColor: string;
  glasses: boolean;
  mustache?: boolean;
}

export interface ManagerPreset {
  id: string;
  name: string;
  role: string;
  catchphrase: string;
  appearance: ManagerAppearance;
}

export interface PlayerSetupConfig {
  playerName: string;
  managerName: string;
  presetId: string | 'custom';
  appearance: ManagerAppearance;
  difficulty: DifficultyLevel;
}

export interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  badgeText: string;
  description: string;
  gravityY: number;
  maxWindForce: number;
  boardSwayAmplitude: number;
  boardSwaySpeed: number;
  handSwayAmount: number;
  trajectoryStepsShown: number;
  scoreMultiplierLabel: string;
}

export interface DartThrowRecord {
  throwNumber: number;
  score: number;
  multiplier: 0 | 1 | 2 | 3;
  sector: number; // 1-20, 25 for outer bull, 50 for inner bull, 0 for miss
  label: string;
  isBullseye: boolean;
  isMiss: boolean;
  callout: string;
  normalizedX: number; // relative to board center (-1..1+)
  normalizedY: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'crimson';
}

export interface RoundSummary {
  id: string;
  playerName: string;
  managerName: string;
  difficulty: DifficultyLevel;
  totalScore: number;
  accuracyPercent: number;
  hits: number;
  bullseyes: number;
  triples: number;
  doubles: number;
  bestThrow: number;
  throws: DartThrowRecord[];
  unlockedAchievements: string[];
  timestamp: number;
}

export interface PersistentStats {
  highScore: number;
  roundsPlayed: number;
  totalBullseyes: number;
  unlockedAchievementIds: string[];
  recentRounds: RoundSummary[];
}
