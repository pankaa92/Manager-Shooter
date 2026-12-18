import {
  AchievementDef,
  DifficultyConfig,
  DifficultyLevel,
  ManagerAppearance,
  ManagerGender,
  ManagerPreset,
  PersistentStats,
  RoundSummary,
  DartThrowRecord,
} from '../types/game';

export const BUILT_IN_MANAGERS: ManagerPreset[] = [
  {
    id: 'chad-synergy',
    name: 'Chad "Synergy" Vance',
    role: 'VP of Buzzwords',
    catchphrase: 'Let us circle back on your weekend.',
    appearance: {
      gender: 'male',
      hairStyle: 'pompadour',
      hairColor: '#3B2820',
      skinTone: '#F4C7A1',
      suitColor: '#263147',
      tieColor: '#FF2A4B',
      glasses: false,
      mustache: false,
    },
  },
  {
    id: 'brenda-replyall',
    name: 'Brenda "Reply-All" Sterling',
    role: 'Director of Micromanagement',
    catchphrase: 'Quick 6:00 PM sync? Just two slides.',
    appearance: {
      gender: 'female',
      hairStyle: 'bob',
      hairColor: '#8B3A2B',
      skinTone: '#F6D3B8',
      suitColor: '#3A2334',
      tieColor: '#FF6B1A',
      glasses: true,
      mustache: false,
    },
  },
  {
    id: 'marcus-friday',
    name: 'Marcus "4:59 PM" Thorne',
    role: 'Regional Compliance Lead',
    catchphrase: 'Tiny scope tweak before you log off!',
    appearance: {
      gender: 'male',
      hairStyle: 'spiky',
      hairColor: '#1E222B',
      skinTone: '#B57B52',
      suitColor: '#242A33',
      tieColor: '#FFB020',
      glasses: true,
      mustache: true,
    },
  },
  {
    id: 'alex-nopto',
    name: 'Alex "No-PTO" Chen',
    role: 'Chief Efficiency Officer',
    catchphrase: 'Have you tried optimizing your lunch?',
    appearance: {
      gender: 'neutral',
      hairStyle: 'undercut',
      hairColor: '#252B3B',
      skinTone: '#ECC39C',
      suitColor: '#1E2E38',
      tieColor: '#FF4F2B',
      glasses: false,
      mustache: false,
    },
  },
];

export const DEFAULT_APPEARANCE_BY_GENDER: Record<ManagerGender, ManagerAppearance> = {
  male: {
    gender: 'male',
    hairStyle: 'pompadour',
    hairColor: '#38251C',
    skinTone: '#F2C59F',
    suitColor: '#252D3D',
    tieColor: '#FF2A4B',
    glasses: true,
    mustache: false,
  },
  female: {
    gender: 'female',
    hairStyle: 'ponytail',
    hairColor: '#6E2E1E',
    skinTone: '#F6D0B1',
    suitColor: '#34243B',
    tieColor: '#FF6B1A',
    glasses: true,
    mustache: false,
  },
  neutral: {
    gender: 'neutral',
    hairStyle: 'undercut',
    hairColor: '#272C3D',
    skinTone: '#E8BC96',
    suitColor: '#212D35',
    tieColor: '#FFB020',
    glasses: false,
    mustache: false,
  },
};

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  intern: {
    id: 'intern',
    label: 'Intern',
    badgeText: 'Steady Board · Full Guide',
    description: 'Calm office air, gentle arc, and full trajectory dots.',
    gravityY: 0.42,
    maxWindForce: 0,
    boardSwayAmplitude: 0,
    boardSwaySpeed: 0,
    handSwayAmount: 0,
    trajectoryStepsShown: 18,
    scoreMultiplierLabel: '1.0x Standard',
  },
  senior: {
    id: 'senior',
    label: 'Senior Dev',
    badgeText: 'AC Draft · Moving Target',
    description: 'Office AC cross-breeze, subtle board sway, and partial aim arc.',
    gravityY: 0.56,
    maxWindForce: 0.00055,
    boardSwayAmplitude: 24,
    boardSwaySpeed: 1.35,
    handSwayAmount: 4,
    trajectoryStepsShown: 10,
    scoreMultiplierLabel: 'Pro Precision',
  },
  vp: {
    id: 'vp',
    label: 'VP Revenge',
    badgeText: 'Gusty Wind · Fast Swivel',
    description: 'Strong AC gusts, brisk target motion, and minimal aim preview.',
    gravityY: 0.68,
    maxWindForce: 0.0011,
    boardSwayAmplitude: 46,
    boardSwaySpeed: 2.15,
    handSwayAmount: 9,
    trajectoryStepsShown: 5,
    scoreMultiplierLabel: 'Legend Mode',
  },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-coup',
    title: 'Coffee Break Coup',
    description: 'Complete your first 10-dart office revenge round.',
    tier: 'bronze',
  },
  {
    id: 'bullseye-hr',
    title: 'Bullseye to HR',
    description: 'Land at least 1 inner or outer bullseye in a round.',
    tier: 'silver',
  },
  {
    id: 'triple-overtime',
    title: 'Triple-Ring Overtime',
    description: 'Score a Triple-20 or hit 2+ Triple segments in one round.',
    tier: 'gold',
  },
  {
    id: 'sharpshooter',
    title: 'Corner Office Sniper',
    description: 'Finish a round with 90% or higher target accuracy.',
    tier: 'silver',
  },
  {
    id: 'zero-misses',
    title: 'Zero Reply-Alls',
    description: 'Hit the scoring board with all 10 darts (100% accuracy).',
    tier: 'gold',
  },
  {
    id: 'score-250',
    title: 'Promotion Denied',
    description: 'Reach 250 or more total points in a single 10-dart round.',
    tier: 'gold',
  },
  {
    id: 'vp-slayer',
    title: 'VP Revenge Champion',
    description: 'Score 180+ points on VP Revenge (Hard) difficulty.',
    tier: 'crimson',
  },
];

export const COMIC_CALLOUTS = {
  bullseye: ['DIRECT SYNERGY!', 'PTO APPROVED!', 'MEETING CANCELED!', 'OUT OF OFFICE!'],
  triple: ['TRIPLE OVERTIME!', 'BONUS SECURED!', 'DEADLINE CRUSHED!'],
  double: ['DOUBLE SHOT!', 'SLACK MUTED!', 'CALENDAR CLEARED!'],
  single: ['MEMO SENT!', 'PINGED!', 'PER MY LAST EMAIL!'],
  miss: ['REPLIED ALL!', 'CC’D HR!', 'MONDAY MORNING!', 'PRINTER JAM!'],
};

export function evaluateAchievements(
  throws: DartThrowRecord[],
  totalScore: number,
  accuracyPercent: number,
  difficulty: DifficultyLevel
): string[] {
  const unlocked: string[] = ['first-coup'];

  const bullseyes = throws.filter((t) => t.isBullseye).length;
  const triples = throws.filter((t) => t.multiplier === 3).length;
  const hasTriple20 = throws.some((t) => t.multiplier === 3 && t.sector === 20);
  const misses = throws.filter((t) => t.isMiss).length;

  if (bullseyes >= 1) unlocked.push('bullseye-hr');
  if (hasTriple20 || triples >= 2) unlocked.push('triple-overtime');
  if (accuracyPercent >= 90) unlocked.push('sharpshooter');
  if (misses === 0 && throws.length === 10) unlocked.push('zero-misses');
  if (totalScore >= 250) unlocked.push('score-250');
  if (difficulty === 'vp' && totalScore >= 180) unlocked.push('vp-slayer');

  return unlocked;
}

const STORAGE_KEY = 'kym2_office_revenge_stats_v1';

export function loadSavedStats(): PersistentStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        highScore: 0,
        roundsPlayed: 0,
        totalBullseyes: 0,
        unlockedAchievementIds: [],
        recentRounds: [],
      };
    }
    const parsed = JSON.parse(raw) as PersistentStats;
    return {
      highScore: Number(parsed.highScore) || 0,
      roundsPlayed: Number(parsed.roundsPlayed) || 0,
      totalBullseyes: Number(parsed.totalBullseyes) || 0,
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : [],
      recentRounds: Array.isArray(parsed.recentRounds) ? parsed.recentRounds : [],
    };
  } catch {
    return {
      highScore: 0,
      roundsPlayed: 0,
      totalBullseyes: 0,
      unlockedAchievementIds: [],
      recentRounds: [],
    };
  }
}

export function saveRoundResult(summary: RoundSummary): PersistentStats {
  const current = loadSavedStats();
  const mergedAchievements = Array.from(
    new Set([...current.unlockedAchievementIds, ...summary.unlockedAchievements])
  );
  const next: PersistentStats = {
    highScore: Math.max(current.highScore, summary.totalScore),
    roundsPlayed: current.roundsPlayed + 1,
    totalBullseyes: current.totalBullseyes + summary.bullseyes,
    unlockedAchievementIds: mergedAchievements,
    recentRounds: [summary, ...current.recentRounds].slice(0, 6),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}
