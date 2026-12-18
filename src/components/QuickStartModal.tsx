import { useState } from 'react';
import { Crosshair, Play, Settings, User, X } from 'lucide-react';
import { DEFAULT_APPEARANCE_BY_GENDER, DIFFICULTY_CONFIGS } from '../data/managers';
import {
  ManagerAppearance,
  ManagerGender,
  PlayerSetupConfig,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { CaricaturePreview } from './CaricaturePreview';

interface QuickStartModalProps {
  initialSetup: PlayerSetupConfig;
  onLaunch: (config: PlayerSetupConfig) => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export function QuickStartModal({
  initialSetup,
  onLaunch,
  onOpenSettings,
  onClose,
}: QuickStartModalProps) {
  const [playerName, setPlayerName] = useState(initialSetup.playerName);
  const [managerName, setManagerName] = useState(initialSetup.managerName);
  const [appearance, setAppearance] = useState<ManagerAppearance>(initialSetup.appearance);
  const [presetId, setPresetId] = useState(initialSetup.presetId);
  const [error, setError] = useState('');

  const handleSelectGender = (gender: ManagerGender) => {
    soundEngine.playUiClick();
    setPresetId('custom');
    const defaults = DEFAULT_APPEARANCE_BY_GENDER[gender];
    setAppearance({
      ...defaults,
      suitColor: appearance.suitColor,
      tieColor: appearance.tieColor,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPlayer = playerName.trim();
    const cleanManager = managerName.trim();
    if (!cleanPlayer || !cleanManager) {
      setError('Please enter both your name and your manager’s name.');
      return;
    }
    soundEngine.playUiClick();
    onLaunch({
      ...initialSetup,
      playerName: cleanPlayer,
      managerName: cleanManager,
      presetId,
      appearance,
    });
  };

  const diffLabel = DIFFICULTY_CONFIGS[initialSetup.difficulty].label;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Start New Match"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-arcade-pop flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#161922] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4 shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white">
              Match Setup
            </h2>
            <p className="text-xs text-slate-400">
              Enter player details to mount your cartoon target on the dart chart
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1E222E] text-slate-300 transition-colors hover:border-[#FF2A4B]/60 hover:text-white"
            aria-label="Close match setup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto grid grid-cols-1 gap-5 p-4 sm:gap-6 sm:p-6 md:grid-cols-12 items-center">
          {/* Left: 3 Essential Fields */}
          <div className="md:col-span-7 space-y-4">
            <div>
              <label htmlFor="quick-player-name" className="block mb-1.5 text-xs font-semibold text-slate-300">
                Your Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="quick-player-name"
                  type="text"
                  maxLength={24}
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] rounded-lg border border-white/10 bg-[#0E1015] py-2.5 pl-9 pr-3 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-[#FF6B1A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="quick-manager-name" className="block mb-1.5 text-xs font-semibold text-slate-300">
                Manager Name
              </label>
              <div className="relative">
                <Crosshair className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF2A4B]" />
                <input
                  id="quick-manager-name"
                  type="text"
                  maxLength={30}
                  value={managerName}
                  onChange={(e) => {
                    setManagerName(e.target.value);
                    setPresetId('custom');
                    setError('');
                  }}
                  placeholder="Enter manager name"
                  className="w-full min-h-[44px] rounded-lg border border-white/10 bg-[#0E1015] py-2.5 pl-9 pr-3 text-base sm:text-sm text-white placeholder:text-slate-500 focus:border-[#FF2A4B] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block mb-1.5 text-xs font-semibold text-slate-300">
                Manager Gender
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['male', 'female', 'neutral'] as ManagerGender[]).map((g) => {
                  const active = appearance.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleSelectGender(g)}
                      className={`min-h-[44px] rounded-lg border py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#FF6B1A] bg-[#FF6B1A]/15 text-white'
                          : 'border-white/10 bg-[#0E1015] text-slate-400 hover:text-white'
                      }`}
                    >
                      {g === 'male' ? 'Male' : g === 'female' ? 'Female' : 'Non-Binary'}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-[#FF2A4B]/40 bg-[#FF2A4B]/10 px-3 py-2 text-xs text-[#FF6B81]">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-400">
              <span>Difficulty: <strong className="text-slate-200">{diffLabel}</strong></span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenSettings();
                }}
                className="inline-flex min-h-[36px] items-center gap-1 text-[#FF6B1A] hover:text-white transition-colors"
              >
                <Settings className="h-3.5 w-3.5" />
                Customize in Settings
              </button>
            </div>
          </div>

          {/* Right: Live Dart Chart Cartoon Preview */}
          <div className="md:col-span-5 flex flex-col items-center text-center rounded-xl border border-white/10 bg-[#0E1015] p-3.5 sm:p-4">
            <span className="text-[11px] font-semibold text-slate-400">
              Dart Chart Preview
            </span>
            <div className="my-2.5 sm:my-3 w-32 h-32 sm:w-40 sm:h-40 rounded-full border-4 border-[#FF6B1A]/60 bg-[#161922] p-2 shadow-[0_0_30px_rgba(255,42,75,0.2)]">
              <CaricaturePreview
                appearance={appearance}
                mood="smug"
                size={156}
                responsive
                showTargetRings
              />
            </div>
            <div className="truncate max-w-full text-sm font-semibold text-white">
              {managerName.trim() || 'Your Manager'}
            </div>
            <div className="text-[11px] text-[#FF6B1A]">
              {appearance.gender === 'male'
                ? 'Male Cartoon Target'
                : appearance.gender === 'female'
                  ? 'Female Cartoon Target'
                  : 'Non-Binary Cartoon Target'}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#12141C] px-4 py-3 sm:px-6 sm:py-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-white/10 bg-[#1E222E] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF2A4B] to-[#FF6B1A] px-6 py-2 font-display text-lg font-bold tracking-wide text-white shadow-lg shadow-[#FF2A4B]/20 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-current" />
            Throw Darts
          </button>
        </div>
      </form>
    </div>
  );
}
