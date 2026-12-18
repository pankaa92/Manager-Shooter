import { Award, ClipboardCheck, Play, Trophy, UserPlus } from 'lucide-react';
import { ACHIEVEMENTS, DIFFICULTY_CONFIGS } from '../data/managers';
import {
  DifficultyLevel,
  PersistentStats,
  PlayerSetupConfig,
  RoundSummary,
} from '../types/game';
import { CaricaturePreview } from './CaricaturePreview';

interface ResultsScreenProps {
  setup: PlayerSetupConfig;
  summary: RoundSummary;
  stats: PersistentStats;
  onPlayAgain: (newDifficulty?: DifficultyLevel) => void;
  onSwitchPlayer: () => void;
  onOpenReport: () => void;
}

function getReviewHeadline(score: number, accuracy: number): string {
  if (score >= 280) return 'Executive Promotion Earned!';
  if (score >= 200) return 'PTO Instantly Approved!';
  if (accuracy >= 70) return 'Friday 5PM Meeting Canceled!';
  if (score >= 100) return 'Performance Review: Solid Aim';
  return 'Back to the Breakroom for Practice';
}

export function ResultsScreen({
  setup,
  summary,
  stats,
  onPlayAgain,
  onSwitchPlayer,
  onOpenReport,
}: ResultsScreenProps) {
  const managerMood =
    summary.totalScore >= 160 || summary.bullseyes >= 1
      ? 'dizzy'
      : summary.totalScore >= 80
        ? 'shocked'
        : 'smug';

  const isNewRecord = summary.totalScore > 0 && summary.totalScore >= stats.highScore;
  const unlockedSet = new Set(summary.unlockedAchievements);
  const careerSet = new Set(stats.unlockedAchievementIds);

  return (
    <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 lg:py-8">
      <div className="animate-arcade-pop mx-auto max-w-5xl space-y-5 sm:space-y-6">
        {/* Top Summary Banner */}
        <div className="grid grid-cols-1 gap-5 sm:gap-6 rounded-xl border border-white/10 bg-[#161922] p-4 sm:p-6 md:grid-cols-12 items-center">
          <div className="md:col-span-4 flex flex-col items-center text-center">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full border-4 border-[#FF2A4B]/70 bg-[#0E1015] p-2 shadow-[0_0_35px_rgba(255,42,75,0.22)]">
              <CaricaturePreview
                appearance={setup.appearance}
                mood={managerMood}
                size={164}
                responsive
                showTargetRings
              />
            </div>
            <div className="mt-3 text-xs text-slate-400">
              Target: <strong className="text-white">{summary.managerName}</strong>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#FF6B1A] font-semibold">
                <span>{summary.playerName}</span>
                <span aria-hidden="true">·</span>
                <span>{DIFFICULTY_CONFIGS[summary.difficulty].label} Mode</span>
                {isNewRecord && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FFB020]">New Career High Score</span>
                  </>
                )}
              </div>
              <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {getReviewHeadline(summary.totalScore, summary.accuracyPercent)}
              </h1>
            </div>

            {/* Primary KPI Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 sm:grid-cols-4 font-mono-tabular">
              <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3 sm:p-3.5">
                <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">FINAL SCORE</div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold text-[#FF2A4B]">{summary.totalScore}</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3 sm:p-3.5">
                <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">ACCURACY</div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold text-[#FF6B1A]">{summary.accuracyPercent}%</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3 sm:p-3.5">
                <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">HITS / 10</div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold text-white">{summary.hits}/10</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3 sm:p-3.5">
                <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">BEST DART</div>
                <div className="mt-1 text-2xl sm:text-3xl font-bold text-[#FFB020]">{summary.bestThrow}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onPlayAgain()}
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF2A4B] to-[#FF6B1A] px-5 py-2.5 font-display text-lg font-bold tracking-wide text-white transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                Play Again
              </button>

              <button
                type="button"
                onClick={onSwitchPlayer}
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-white/15 bg-[#1E222E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#FF6B1A] whitespace-nowrap shrink-0"
              >
                <UserPlus className="h-4 w-4 text-[#FF6B1A]" />
                New Player / Manager
              </button>

              <button
                type="button"
                onClick={onOpenReport}
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-white/10 bg-[#0E1015] px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
              >
                <ClipboardCheck className="h-4 w-4 text-[#FFB020]" />
                Testing Report
              </button>
            </div>
          </div>
        </div>

        {/* Throw-by-Throw Breakdown */}
        <div className="rounded-xl border border-white/10 bg-[#161922] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              10-Dart Throw Breakdown
            </h2>
            <span className="text-xs text-slate-400 font-mono-tabular">
              Bullseyes: {summary.bullseyes} · Triples: {summary.triples} · Doubles: {summary.doubles}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {summary.throws.map((t) => (
              <div
                key={t.throwNumber}
                className={`rounded-lg border p-2 text-center font-mono-tabular ${
                  t.isMiss
                    ? 'border-white/10 bg-[#0E1015] text-slate-500'
                    : t.isBullseye
                      ? 'border-[#FF2A4B]/70 bg-[#FF2A4B]/15 text-white'
                      : t.multiplier >= 2
                        ? 'border-[#FF6B1A]/60 bg-[#FF6B1A]/15 text-[#FFB020]'
                        : 'border-white/10 bg-[#1E222E] text-slate-200'
                }`}
              >
                <div className="text-[10px] text-slate-400">#{t.throwNumber}</div>
                <div className="mt-0.5 text-sm font-bold">{t.label}</div>
                <div className="text-[11px] opacity-80">+{t.score}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements Awarded */}
        <div className="rounded-xl border border-white/10 bg-[#161922] p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#FFB020]" />
              <h2 className="font-display text-xl font-bold text-white">
                Achievements Awarded
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-mono-tabular">
              <Trophy className="h-3.5 w-3.5 text-[#FFB020]" />
              <span>Career Unlocked: {stats.unlockedAchievementIds.length} / {ACHIEVEMENTS.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ACHIEVEMENTS.map((ach) => {
              const earnedThisRound = unlockedSet.has(ach.id);
              const earnedEver = careerSet.has(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-lg border p-3.5 transition-colors ${
                    earnedThisRound
                      ? 'border-[#FFB020]/70 bg-[#FFB020]/10'
                      : earnedEver
                        ? 'border-white/15 bg-[#1E222E]/70'
                        : 'border-white/5 bg-[#0E1015]/70 opacity-55'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">{ach.title}</span>
                    <span
                      className={`text-[11px] font-semibold ${
                        earnedThisRound
                          ? 'text-[#FFB020]'
                          : earnedEver
                            ? 'text-emerald-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {earnedThisRound ? 'Earned!' : earnedEver ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{ach.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
