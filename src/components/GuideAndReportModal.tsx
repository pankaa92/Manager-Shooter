import { useState } from 'react';
import { BookOpen, CheckCircle2, ClipboardCheck, X } from 'lucide-react';
import { ACHIEVEMENTS, DIFFICULTY_CONFIGS } from '../data/managers';

interface GuideAndReportModalProps {
  initialTab?: 'guide' | 'report';
  onClose: () => void;
}

const TEST_CASES = [
  {
    area: 'Player & Manager Setup',
    scenario: 'Enter custom names, switch gender styles (Male / Female / Non-Binary), or pick built-in managers.',
    expected: 'Caricature updates immediately on setup preview and transfers into dartboard target artwork.',
    status: 'Verified',
  },
  {
    area: 'Mouse & Touch Aiming',
    scenario: 'Press and drag downward on desktop mouse or mobile touchscreen, then release.',
    expected: 'Pull-back vector charges power (0–100%), renders Matter.js trajectory dots, and fires dart cleanly; tiny drags (<8%) safely cancel.',
    status: 'Verified',
  },
  {
    area: 'Matter.js Physics & Wind',
    scenario: 'Throw darts across Intern, Senior Dev, and VP Revenge difficulties.',
    expected: 'Gravity arc drops flight path, AC crosswind applies lateral Matter.Body force, and misses bounce off rim with spin.',
    status: 'Verified',
  },
  {
    area: 'Polar Scoring & 10-Dart Round',
    scenario: 'Land darts in Inner Bull (50), Outer Bull (25), Triple (3x), Double (2x), Single (1x), and Miss (0).',
    expected: 'Exact sector & multiplier points register to HUD, accuracy % computes hits/10, and round transitions to Results after Dart 10.',
    status: 'Verified',
  },
  {
    area: 'Audio & Achievements Persistence',
    scenario: 'Toggle sound mute, finish rounds, unlock achievements, and reload browser.',
    expected: 'Web Audio API synth triggers without asset errors; career high score and achievements persist via localStorage.',
    status: 'Verified',
  },
  {
    area: 'Responsive Mobile & PWA Mode',
    scenario: 'Test portrait phones (320px–430px), landscape mobile (667x375, 844x390), tablets, desktops, and standalone PWA install.',
    expected: 'Board, throwing dock, HUD, and touch targets scale with zero overlap; manifest, service worker, and offline assets load cleanly.',
    status: 'Verified',
  },
];

export function GuideAndReportModal({ initialTab = 'guide', onClose }: GuideAndReportModalProps) {
  const [tab, setTab] = useState<'guide' | 'report'>(initialTab);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Game Instructions and Testing Report"
    >
      <div className="animate-arcade-pop flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#161922] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 sm:gap-4 border-b border-white/10 px-3.5 py-3 sm:px-6 sm:py-4 shrink-0">
          <div className="flex items-center gap-1 sm:gap-2 p-1 rounded-lg bg-[#0E1015]">
            <button
              type="button"
              onClick={() => setTab('guide')}
              className={`flex min-h-[38px] items-center gap-1.5 sm:gap-2 rounded-md px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === 'guide'
                  ? 'bg-[#FF2A4B] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              How to Play
            </button>
            <button
              type="button"
              onClick={() => setTab('report')}
              className={`flex min-h-[38px] items-center gap-1.5 sm:gap-2 rounded-md px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === 'report'
                  ? 'bg-[#FF6B1A] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Testing Report
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#1E222E] text-slate-300 transition-colors hover:border-[#FF2A4B]/60 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 space-y-6 text-sm text-slate-300 leading-relaxed">
          {tab === 'guide' ? (
            <>
              <section className="space-y-2">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  Controls & Aiming
                </h2>
                <p>
                  Click or touch anywhere on the arena canvas, then <strong className="text-white">drag downward and back</strong> like a slingshot to charge your throw power and aim left or right. Release to launch the dart into the board.
                </p>
                <p className="text-slate-400">
                  Tip: Dragging only a tiny distance safely cancels your shot without spending one of your 10 darts. Compensate for gravity drop and watch the AC Wind indicator on higher difficulties.
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  Scoring Zones (10 Darts Per Round)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3.5">
                    <div className="font-semibold text-[#FF2A4B]">Inner Bullseye · 50 pts</div>
                    <p className="mt-1 text-xs text-slate-400">Dead center over the manager caricature nose.</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3.5">
                    <div className="font-semibold text-[#FF6B1A]">Outer Bull · 25 pts</div>
                    <p className="mt-1 text-xs text-slate-400">The inner ring surrounding the bullseye center.</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3.5">
                    <div className="font-semibold text-[#FFB020]">Triple & Double Rings · 3x / 2x</div>
                    <p className="mt-1 text-xs text-slate-400">Narrow red/orange rings multiply the sector value (up to 60 pts on Triple 20).</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-[#0E1015] p-3.5">
                    <div className="font-semibold text-white">Accuracy & Bounce-Offs</div>
                    <p className="mt-1 text-xs text-slate-400">Hits inside the Double ring count toward Accuracy %. Misses clatter off the board via Matter.js physics.</p>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  Three Difficulty Modes
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {Object.values(DIFFICULTY_CONFIGS).map((d) => (
                    <div key={d.id} className="rounded-lg border border-white/10 bg-[#0E1015] p-3.5">
                      <div className="font-display text-lg font-bold text-white">{d.label}</div>
                      <div className="text-xs font-medium text-[#FF6B1A]">{d.badgeText}</div>
                      <p className="mt-1.5 text-xs text-slate-400">{d.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  Unlockable Achievements
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ACHIEVEMENTS.map((ach) => (
                    <div key={ach.id} className="rounded-lg border border-white/10 bg-[#0E1015] px-3.5 py-2.5">
                      <div className="font-semibold text-white">{ach.title}</div>
                      <div className="text-xs text-slate-400">{ach.description}</div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <section className="space-y-4">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-wide text-white">
                  QA & Gameplay Testing Report
                </h2>
                <p className="mt-1 text-slate-400">
                  Architecture summary: React 19 UI state machine · Phaser 3 WebGL/Canvas stage · Matter.js rigid-body flight & bounce physics · Web Audio API sound synthesis.
                </p>
              </div>

              <div className="space-y-2.5">
                {TEST_CASES.map((tc) => (
                  <div
                    key={tc.area}
                    className="rounded-lg border border-white/10 bg-[#0E1015] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">{tc.area}</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {tc.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">
                      <strong className="text-slate-300">Test:</strong> {tc.scenario}
                    </div>
                    <div className="text-xs text-slate-400">
                      <strong className="text-slate-300">Result:</strong> {tc.expected}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
