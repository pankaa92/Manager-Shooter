import { useCallback, useState } from 'react';
import { Settings, Volume2, VolumeX } from 'lucide-react';
import { DartArenaCanvas } from './components/DartArenaCanvas';
import { GameHud } from './components/GameHud';
import { GuideAndReportModal } from './components/GuideAndReportModal';
import { HomeScreen } from './components/HomeScreen';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { QuickStartModal } from './components/QuickStartModal';
import { ResultsScreen } from './components/ResultsScreen';
import { SettingsModal } from './components/SettingsModal';
import {
  BUILT_IN_MANAGERS,
  evaluateAchievements,
  loadSavedStats,
  saveRoundResult,
} from './data/managers';
import {
  DartThrowRecord,
  DifficultyLevel,
  GamePhase,
  PersistentStats,
  PlayerSetupConfig,
  RoundSummary,
} from './types/game';
import { soundEngine } from './utils/soundEngine';

const INITIAL_SETUP: PlayerSetupConfig = {
  playerName: 'Jordan',
  managerName: BUILT_IN_MANAGERS[0].name,
  presetId: BUILT_IN_MANAGERS[0].id,
  appearance: { ...BUILT_IN_MANAGERS[0].appearance },
  difficulty: 'intern',
};

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('SETUP');
  const [setup, setSetup] = useState<PlayerSetupConfig>(INITIAL_SETUP);
  const [throws, setThrows] = useState<DartThrowRecord[]>([]);
  const [roundKey, setRoundKey] = useState(1);
  const [isAiming, setIsAiming] = useState(false);
  const [powerPct, setPowerPct] = useState(0);
  const [muted, setMuted] = useState(false);
  const [stats, setStats] = useState<PersistentStats>(() => loadSavedStats());
  const [lastSummary, setLastSummary] = useState<RoundSummary | null>(null);
  const [modalTab, setModalTab] = useState<'guide' | 'report' | null>(null);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.playUiClick();
  };

  const handleStartGame = (nextSetup: PlayerSetupConfig) => {
    setSetup(nextSetup);
    setThrows([]);
    setIsAiming(false);
    setPowerPct(0);
    setShowQuickStart(false);
    setShowSettings(false);
    setRoundKey((k) => k + 1);
    setPhase('PLAYING');
  };

  const handleRestartRound = useCallback(() => {
    soundEngine.playUiClick();
    setThrows([]);
    setIsAiming(false);
    setPowerPct(0);
    setRoundKey((k) => k + 1);
    setPhase('PLAYING');
  }, []);

  const handleDartScored = useCallback(
    (record: DartThrowRecord) => {
      setThrows((prev) => {
        if (prev.length >= 10) return prev;
        const nextThrows = [...prev, record];

        if (nextThrows.length === 10) {
          const totalScore = nextThrows.reduce((sum, t) => sum + t.score, 0);
          const hits = nextThrows.filter((t) => !t.isMiss).length;
          const accuracyPercent = Math.round((hits / 10) * 100);
          const bullseyes = nextThrows.filter((t) => t.isBullseye).length;
          const triples = nextThrows.filter((t) => t.multiplier === 3).length;
          const doubles = nextThrows.filter((t) => t.multiplier === 2).length;
          const bestThrow = nextThrows.reduce((max, t) => Math.max(max, t.score), 0);
          const unlockedAchievements = evaluateAchievements(
            nextThrows,
            totalScore,
            accuracyPercent,
            setup.difficulty
          );

          const summary: RoundSummary = {
            id: `${Date.now()}`,
            playerName: setup.playerName,
            managerName: setup.managerName,
            difficulty: setup.difficulty,
            totalScore,
            accuracyPercent,
            hits,
            bullseyes,
            triples,
            doubles,
            bestThrow,
            throws: nextThrows,
            unlockedAchievements,
            timestamp: Date.now(),
          };

          setTimeout(() => {
            soundEngine.playRoundComplete();
            const updated = saveRoundResult(summary);
            setStats(updated);
            setLastSummary(summary);
            setPhase('RESULTS');
          }, 780);
        }

        return nextThrows;
      });
    },
    [setup]
  );

  const handleAimStateChange = useCallback((aiming: boolean, pct: number) => {
    setIsAiming(aiming);
    setPowerPct(pct);
  }, []);

  const handlePlayAgain = (newDifficulty?: DifficultyLevel) => {
    soundEngine.playUiClick();
    if (newDifficulty) {
      setSetup((prev) => ({ ...prev, difficulty: newDifficulty }));
    }
    setThrows([]);
    setRoundKey((k) => k + 1);
    setPhase('PLAYING');
  };

  return (
    <div
      className={`flex flex-col bg-[#0E1015] text-[#F4F5F7] ${
        phase === 'PLAYING' ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'
      }`}
    >
      {/* Clean 3-Zone Top Bar with Mobile Safe Areas */}
      <header className="relative z-30 flex items-center justify-between gap-2 sm:gap-6 border-b border-white/10 bg-[#12141C] px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:px-6 sm:py-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setPhase('SETUP');
          }}
          className="font-display text-lg sm:text-2xl font-extrabold tracking-wide text-white min-w-0 truncate hover:text-[#FF6B1A] transition-colors"
        >
          KILL YOUR MANAGER 2
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setPhase('SETUP');
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setModalTab('guide');
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            How to Play
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setModalTab('report');
            }}
            className="hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Testing Report
          </button>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setShowSettings(true);
            }}
            className="flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1E222E] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#FF6B1A] hover:text-white whitespace-nowrap shrink-0"
            aria-label="Open game settings"
          >
            <Settings className="h-4 w-4 text-[#FF6B1A]" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#1E222E] px-2.5 sm:px-3 text-xs font-semibold text-slate-200 transition-colors hover:border-[#FF6B1A] hover:text-white whitespace-nowrap shrink-0"
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-[#FF6B1A]" />}
            <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </header>

      {/* Main State Machine */}
      {phase === 'SETUP' && (
        <HomeScreen
          setup={setup}
          stats={stats}
          onClickStart={() => setShowQuickStart(true)}
          onOpenSettings={() => setShowSettings(true)}
          onOpenGuide={() => setModalTab('guide')}
          onOpenReport={() => setModalTab('report')}
        />
      )}

      {phase === 'PLAYING' && (
        <main className="flex flex-1 min-h-0 flex-col overflow-hidden">
          <GameHud
            setup={setup}
            throws={throws}
            isAiming={isAiming}
            powerPct={powerPct}
            onRestartRound={handleRestartRound}
            onBackToSetup={() => {
              soundEngine.playUiClick();
              setPhase('SETUP');
            }}
          />
          <div className="flex-1 min-h-0 p-1.5 sm:p-3 lg:p-4 flex flex-col">
            <DartArenaCanvas
              setup={setup}
              roundKey={roundKey}
              onDartScored={handleDartScored}
              onAimStateChange={handleAimStateChange}
            />
          </div>
        </main>
      )}

      {phase === 'RESULTS' && lastSummary && (
        <ResultsScreen
          setup={setup}
          summary={lastSummary}
          stats={stats}
          onPlayAgain={handlePlayAgain}
          onSwitchPlayer={() => {
            soundEngine.playUiClick();
            setPhase('SETUP');
            setShowQuickStart(true);
          }}
          onOpenReport={() => {
            soundEngine.playUiClick();
            setModalTab('report');
          }}
        />
      )}

      {/* Quick Start Match Modal (Name, Manager Name, Manager Gender + Cartoon Target Preview) */}
      {showQuickStart && (
        <QuickStartModal
          initialSetup={setup}
          onLaunch={handleStartGame}
          onOpenSettings={() => {
            setShowQuickStart(false);
            setShowSettings(true);
          }}
          onClose={() => {
            soundEngine.playUiClick();
            setShowQuickStart(false);
          }}
        />
      )}

      {/* Full Customization & Difficulty Settings Modal */}
      {showSettings && (
        <SettingsModal
          setup={setup}
          onSave={(updated) => setSetup(updated)}
          onClose={() => {
            soundEngine.playUiClick();
            setShowSettings(false);
          }}
        />
      )}

      {modalTab && (
        <GuideAndReportModal
          initialTab={modalTab}
          onClose={() => {
            soundEngine.playUiClick();
            setModalTab(null);
          }}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
