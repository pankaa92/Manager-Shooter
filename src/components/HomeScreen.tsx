import { Play, Settings, Trophy } from 'lucide-react';
import { DIFFICULTY_CONFIGS } from '../data/managers';
import { PersistentStats, PlayerSetupConfig } from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { CaricaturePreview } from './CaricaturePreview';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeScreenProps {
  setup: PlayerSetupConfig;
  stats: PersistentStats;
  onClickStart: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onOpenReport: () => void;
}

export function HomeScreen({
  setup,
  stats,
  onClickStart,
  onOpenSettings,
  onOpenGuide,
  onOpenReport,
}: HomeScreenProps) {
  const diffLabel = DIFFICULTY_CONFIGS[setup.difficulty].label;

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-y-auto px-3 py-5 sm:px-6 sm:py-8">
      {/* Cartoon office backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-25 bg-cover bg-center"
        style={{ backgroundImage: 'url(/src/assets/images/office_breakroom_wall_1797571780345.jpg)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#0E1015]/75 via-[#0E1015]/88 to-[#0E1015]"
        aria-hidden="true"
      />

      {/* Clean Focused Arcade Hero */}
      <div className="animate-arcade-pop relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center gap-6 md:flex-row md:items-center md:justify-between md:gap-8 rounded-2xl border border-white/10 bg-[#161922]/90 p-5 sm:p-8 lg:p-10 shadow-2xl">
        {/* Left: Title & Primary Actions */}
        <div className="flex w-full max-w-md flex-col items-center text-center md:items-start md:text-left">
          <p className="text-xs font-semibold tracking-wider text-[#FF6B1A]">
            Office Arcade Darts · 10-Dart Challenge
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl text-balance leading-[0.95]">
            Kill Your Manager 2
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
            Personalize your manager’s cartoon target, pull back to aim, and chase bullseyes in the breakroom.
          </p>

          {/* Unboxed Career Stats */}
          <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3 text-xs text-slate-300 font-mono-tabular">
            <span className="inline-flex items-center gap-1.5 text-white font-semibold">
              <Trophy className="h-3.5 w-3.5 text-[#FFB020]" />
              Best: {stats.highScore}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span>Mode: {diffLabel}</span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span>Badges: {stats.unlockedAchievementIds.length}/7</span>
          </div>

          {/* Focal Buttons */}
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onClickStart();
              }}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2.5 rounded-lg bg-gradient-to-r from-[#FF2A4B] to-[#FF6B1A] px-6 py-3 font-display text-xl font-bold tracking-wide text-white shadow-lg shadow-[#FF2A4B]/25 transition-transform hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Play className="h-5 w-5 fill-current" />
              Start Game
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenSettings();
              }}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#1E222E] px-5 py-3 text-sm font-semibold text-slate-100 transition-colors hover:border-[#FF6B1A] hover:text-white whitespace-nowrap shrink-0"
            >
              <Settings className="h-4 w-4 text-[#FF6B1A]" />
              Settings
            </button>

            <PWAInstallButton variant="hero" />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenGuide();
              }}
              className="min-h-[36px] hover:text-white underline-offset-4 hover:underline"
            >
              How to Play & Rules
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playUiClick();
                onOpenReport();
              }}
              className="md:hidden min-h-[36px] hover:text-white underline-offset-4 hover:underline"
            >
              Testing Report
            </button>
          </div>
        </div>

        {/* Right: Clean Dartboard Target Showcase */}
        <div className="flex flex-col items-center shrink-0">
          <div className="w-44 h-44 sm:w-52 sm:h-52 md:w-56 md:h-56 rounded-full border-4 border-[#FF6B1A]/65 bg-[#0E1015] p-2.5 sm:p-3 shadow-[0_0_50px_rgba(255,42,75,0.22)]">
            <CaricaturePreview
              appearance={setup.appearance}
              mood="smug"
              size={220}
              responsive
              showTargetRings
            />
          </div>
          <div className="mt-2.5 text-xs text-slate-400 text-center">
            Current Target: <span className="font-semibold text-white">{setup.managerName}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
