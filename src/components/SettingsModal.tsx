import { useState } from 'react';
import { Check, Eye, X } from 'lucide-react';
import {
  BUILT_IN_MANAGERS,
  DEFAULT_APPEARANCE_BY_GENDER,
  DIFFICULTY_CONFIGS,
} from '../data/managers';
import {
  CaricatureMood,
  DifficultyLevel,
  ManagerAppearance,
  ManagerGender,
  PlayerSetupConfig,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';
import { CaricaturePreview } from './CaricaturePreview';

interface SettingsModalProps {
  setup: PlayerSetupConfig;
  onSave: (updated: PlayerSetupConfig) => void;
  onClose: () => void;
}

const HAIR_COLORS = ['#231F20', '#4A2C1D', '#8B3A2B', '#C68B3A', '#9CA3AF', '#FF2A4B'];
const SUIT_COLORS = ['#252D3D', '#3A2334', '#1E2E38', '#2A2A2E', '#422026'];
const HAIR_STYLES: Array<{ id: ManagerAppearance['hairStyle']; label: string }> = [
  { id: 'pompadour', label: 'Exec Swept' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'bob', label: 'Sharp Bob' },
  { id: 'ponytail', label: 'High Tail' },
  { id: 'undercut', label: 'Undercut' },
  { id: 'wavy', label: 'Wavy' },
];

export function SettingsModal({ setup, onSave, onClose }: SettingsModalProps) {
  const [draft, setDraft] = useState<PlayerSetupConfig>(setup);
  const [previewMood, setPreviewMood] = useState<CaricatureMood>('smug');

  const handleSelectPreset = (id: string) => {
    const preset = BUILT_IN_MANAGERS.find((m) => m.id === id);
    if (!preset) return;
    soundEngine.playUiClick();
    setDraft((prev) => ({
      ...prev,
      presetId: preset.id,
      managerName: preset.name,
      appearance: { ...preset.appearance },
    }));
  };

  const handleGenderChange = (gender: ManagerGender) => {
    soundEngine.playUiClick();
    const defaults = DEFAULT_APPEARANCE_BY_GENDER[gender];
    setDraft((prev) => ({
      ...prev,
      presetId: 'custom',
      appearance: {
        ...prev.appearance,
        gender,
        hairStyle: defaults.hairStyle,
      },
    }));
  };

  const updateAppearance = (patch: Partial<ManagerAppearance>) => {
    soundEngine.playUiClick();
    setDraft((prev) => ({
      ...prev,
      presetId: 'custom',
      appearance: { ...prev.appearance, ...patch },
    }));
  };

  const handleDone = () => {
    soundEngine.playUiClick();
    onSave(draft);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game Settings and Customization"
    >
      <div className="animate-arcade-pop flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#161922] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4 shrink-0">
          <div className="min-w-0 pr-2">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-white">
              Settings & Target Customization
            </h2>
            <p className="text-xs text-slate-400">
              Choose built-in managers, caricature traits, and arcade difficulty
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1E222E] text-slate-300 hover:border-[#FF2A4B]/60 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Customization Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-5">
              {/* Built-in Fictional Managers */}
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-300">
                  Built-In Fictional Managers
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BUILT_IN_MANAGERS.map((mgr) => {
                    const selected = draft.presetId === mgr.id;
                    return (
                      <button
                        key={mgr.id}
                        type="button"
                        onClick={() => handleSelectPreset(mgr.id)}
                        className={`flex items-center gap-3 rounded-lg border p-2.5 text-left transition-colors ${
                          selected
                            ? 'border-[#FF2A4B] bg-[#FF2A4B]/12'
                            : 'border-white/10 bg-[#0E1015] hover:border-white/25'
                        }`}
                      >
                        <CaricaturePreview
                          appearance={mgr.appearance}
                          size={44}
                          className="shrink-0 border border-white/15"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-white">
                            {mgr.name}
                          </div>
                          <div className="truncate text-[11px] text-[#FF6B1A]">
                            {mgr.role}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Caricature Traits */}
              <div className="space-y-3 border-t border-white/10 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-300">
                    Cartoon Caricature Appearance
                  </span>
                  <div className="flex items-center gap-1 rounded-lg bg-[#0E1015] p-1">
                    {(['male', 'female', 'neutral'] as ManagerGender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleGenderChange(g)}
                        className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                          draft.appearance.gender === g
                            ? 'bg-[#FF6B1A] text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {g === 'male' ? 'Male' : g === 'female' ? 'Female' : 'Non-Binary'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="block mb-1.5 text-xs text-slate-400">Hair Style</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {HAIR_STYLES.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => updateAppearance({ hairStyle: hs.id })}
                          className={`rounded-md border px-2 py-1.5 text-xs font-medium truncate ${
                            draft.appearance.hairStyle === hs.id
                              ? 'border-[#FF6B1A] bg-[#FF6B1A]/15 text-white'
                              : 'border-white/10 bg-[#0E1015] text-slate-400 hover:text-white'
                          }`}
                        >
                          {hs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">Hair</span>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-1.5">
                        {HAIR_COLORS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateAppearance({ hairColor: hex })}
                            style={{ backgroundColor: hex }}
                            aria-label={`Select hair color ${hex}`}
                            className={`h-8 w-8 sm:h-6 sm:w-6 rounded-full border-2 ${
                              draft.appearance.hairColor === hex
                                ? 'scale-110 border-white'
                                : 'border-transparent opacity-80 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">Blazer</span>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-1.5">
                        {SUIT_COLORS.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => updateAppearance({ suitColor: hex })}
                            style={{ backgroundColor: hex }}
                            aria-label={`Select blazer color ${hex}`}
                            className={`h-8 w-8 sm:h-6 sm:w-6 rounded-full border-2 ${
                              draft.appearance.suitColor === hex
                                ? 'scale-110 border-[#FF6B1A]'
                                : 'border-white/20 opacity-80 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">Extras</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateAppearance({ glasses: !draft.appearance.glasses })}
                          className={`min-h-[38px] rounded-md border px-3 py-1 text-xs font-medium ${
                            draft.appearance.glasses
                              ? 'border-[#FF6B1A] bg-[#FF6B1A]/15 text-white'
                              : 'border-white/10 bg-[#0E1015] text-slate-400'
                          }`}
                        >
                          Glasses: {draft.appearance.glasses ? 'On' : 'Off'}
                        </button>
                        <button
                          type="button"
                          onClick={() => updateAppearance({ mustache: !draft.appearance.mustache })}
                          className={`min-h-[38px] rounded-md border px-3 py-1 text-xs font-medium ${
                            draft.appearance.mustache
                              ? 'border-[#FF6B1A] bg-[#FF6B1A]/15 text-white'
                              : 'border-white/10 bg-[#0E1015] text-slate-400'
                          }`}
                        >
                          Stache: {draft.appearance.mustache ? 'On' : 'Off'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Difficulty */}
              <div className="border-t border-white/10 pt-4">
                <span className="block mb-2 text-xs font-semibold text-slate-300">
                  Difficulty Level
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(Object.keys(DIFFICULTY_CONFIGS) as DifficultyLevel[]).map((lvl) => {
                    const cfg = DIFFICULTY_CONFIGS[lvl];
                    const active = draft.difficulty === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          soundEngine.playUiClick();
                          setDraft((prev) => ({ ...prev, difficulty: lvl }));
                        }}
                        className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#FF2A4B] bg-[#FF2A4B]/15'
                            : 'border-white/10 bg-[#0E1015] hover:border-white/25'
                        }`}
                      >
                        <div className="font-display text-lg font-bold text-white">
                          {cfg.label}
                        </div>
                        <div className="text-[11px] text-[#FF6B1A]">{cfg.badgeText}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Live Target Preview */}
            <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-white/10 bg-[#0E1015] p-4 sm:p-5 text-center">
              <div className="text-xs font-semibold text-slate-400">
                Target Preview
              </div>
              <div className="my-3 sm:my-4 w-36 h-36 sm:w-44 sm:h-44 rounded-full border-4 border-[#FF6B1A]/60 bg-[#161922] p-2.5 shadow-[0_0_35px_rgba(255,42,75,0.2)]">
                <CaricaturePreview
                  appearance={draft.appearance}
                  mood={previewMood}
                  size={180}
                  responsive
                  showTargetRings
                />
              </div>

              <div className="w-full max-w-xs">
                <div className="mb-1.5 flex items-center justify-center gap-1.5 text-xs text-slate-400">
                  <Eye className="h-3.5 w-3.5" />
                  <span>Expression Preview</span>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#161922] p-1">
                  {(['smug', 'nervous', 'shocked', 'dizzy'] as CaricatureMood[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        setPreviewMood(m);
                      }}
                      className={`min-h-[36px] rounded-md py-1.5 text-xs font-medium capitalize ${
                        previewMood === m
                          ? 'bg-[#FF6B1A] text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-white/10 bg-[#12141C] px-4 py-3 sm:px-6 sm:py-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-lg border border-white/10 bg-[#1E222E] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDone}
            className="flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF2A4B] to-[#FF6B1A] px-5 py-2 text-sm font-semibold text-white"
          >
            <Check className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
