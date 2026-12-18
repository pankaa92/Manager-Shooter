import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DIFFICULTY_CONFIGS } from '../data/managers';
import { DartThrowRecord, PlayerSetupConfig } from '../types/game';

interface GameHudProps {
  setup: PlayerSetupConfig;
  throws: DartThrowRecord[];
  isAiming: boolean;
  powerPct: number;
  onRestartRound: () => void;
  onBackToSetup: () => void;
}

export function GameHud({
  setup,
  throws,
  isAiming,
  powerPct,
  onRestartRound,
  onBackToSetup,
}: GameHudProps) {
  const totalScore = throws.reduce((acc, t) => acc + t.score, 0);
  const hits = throws.filter((t) => !t.isMiss).length;
  const accuracyPct = throws.length > 0 ? Math.round((hits / throws.length) * 100) : 0;
  const remaining = 10 - throws.length;
  const diffLabel = DIFFICULTY_CONFIGS[setup.difficulty].label;
  const lastThrow = throws[throws.length - 1];

  return (
    <div className="border-b border-white/10 bg-[#161922] px-2.5 py-1.5 sm:px-6 sm:py-2.5">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 sm:gap-3">
        {/* Matchup & Last Throw */}
        <div className="min-w-0 flex-1 lg:flex-initial">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400">
            <span className="truncate font-semibold text-white max-w-[72px] sm:max-w-[140px]">
              {setup.playerName}
            </span>
            <span className="hidden xs:inline">vs</span>
            <span className="truncate font-semibold text-[#FF6B1A] max-w-[92px] sm:max-w-[170px]">
              {setup.managerName}
            </span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline whitespace-nowrap">{diffLabel}</span>
          </div>
          <div className="mt-0.5 truncate text-[11px] sm:text-xs text-slate-400 font-mono-tabular">
            {isAiming
              ? `Power: ${powerPct}%`
              : lastThrow
                ? `${lastThrow.label} (${lastThrow.score > 0 ? `+${lastThrow.score}` : '0'}) · ${remaining} left`
                : `Ready · ${remaining} Darts`}
          </div>
        </div>

        {/* 10-Dart Visual Rack (desktop/tablet tall) */}
        <div className="hidden lg:flex items-center justify-center gap-1.5">
          {Array.from({ length: 10 }).map((_, idx) => {
            const record = throws[idx];
            const isNext = idx === throws.length;
            return (
              <div
                key={idx}
                className={`flex h-8 min-w-[34px] items-center justify-center rounded border px-1 font-mono-tabular text-[11px] font-bold transition-colors ${
                  record
                    ? record.isMiss
                      ? 'border-white/10 bg-[#0E1015] text-slate-500'
                      : record.isBullseye
                        ? 'border-[#FF2A4B] bg-[#FF2A4B]/20 text-white'
                        : record.multiplier >= 2
                          ? 'border-[#FF6B1A]/70 bg-[#FF6B1A]/15 text-[#FFB020]'
                          : 'border-white/15 bg-[#1E222E] text-slate-200'
                    : isNext
                      ? 'border-[#FF6B1A] bg-[#FF6B1A]/10 text-[#FF6B1A]'
                      : 'border-white/10 bg-[#0E1015]/60 text-slate-600'
                }`}
                title={record ? `Dart ${idx + 1}: ${record.label} (+${record.score})` : `Dart ${idx + 1}`}
              >
                {record ? (record.isMiss ? '—' : record.score) : idx + 1}
              </div>
            );
          })}
        </div>

        {/* Score, Accuracy & Quick Actions */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-4 font-mono-tabular">
            <div className="text-right">
              <div className="text-[9px] sm:text-[10px] font-semibold text-slate-400">SCORE</div>
              <div className="text-base sm:text-xl font-bold leading-none text-white">{totalScore}</div>
            </div>
            <div className="text-right">
              <div className="text-[9px] sm:text-[10px] font-semibold text-slate-400">ACC</div>
              <div className="text-base sm:text-xl font-bold leading-none text-[#FF6B1A]">{accuracyPct}%</div>
            </div>
            <div className="hidden sm:block text-right">
              <div className="text-[10px] font-semibold text-slate-400">DARTS</div>
              <div className="text-xl font-bold leading-none text-slate-200">{remaining}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRestartRound}
              className="flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1E222E] px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-[#FF6B1A] hover:text-white whitespace-nowrap shrink-0"
              title="Restart 10-dart round"
              aria-label="Restart 10-dart round"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Restart</span>
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1E222E] px-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap shrink-0"
              title="Change player, manager, or difficulty"
              aria-label="Change setup"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Setup</span>
            </button>
          </div>
        </div>
      </div>

      {/* Slim 10-Dart Progress Strip on Mobile/Tablet (<lg) */}
      <div className="mt-1.5 flex lg:hidden items-center gap-1" aria-hidden="true">
        {Array.from({ length: 10 }).map((_, idx) => {
          const record = throws[idx];
          const isNext = idx === throws.length;
          return (
            <div
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                record
                  ? record.isMiss
                    ? 'bg-slate-700'
                    : record.isBullseye
                      ? 'bg-[#FF2A4B]'
                      : record.multiplier >= 2
                        ? 'bg-[#FFB020]'
                        : 'bg-[#FF6B1A]'
                  : isNext
                    ? 'bg-[#FF6B1A]/40'
                    : 'bg-white/10'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
