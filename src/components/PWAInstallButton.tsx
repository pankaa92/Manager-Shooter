import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundEngine } from '../utils/soundEngine';

interface PWAInstallButtonProps {
  variant?: 'header' | 'hero';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playUiClick();
          void install();
        }}
        className={
          variant === 'hero'
            ? 'flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF6B1A]/25 whitespace-nowrap shrink-0'
            : 'flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-2.5 sm:px-3 text-xs font-semibold text-white transition-colors hover:bg-[#FF6B1A]/25 whitespace-nowrap shrink-0'
        }
        aria-label="Install Kill Your Manager 2 as an app"
      >
        <Download className="h-4 w-4 text-[#FF6B1A]" />
        <span className={variant === 'hero' ? 'inline' : 'hidden sm:inline'}>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setShowIOSGuide(true);
          }}
          className={
            variant === 'hero'
              ? 'flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF6B1A]/25 whitespace-nowrap shrink-0'
              : 'flex h-10 sm:h-9 items-center gap-1.5 rounded-lg border border-[#FF6B1A]/60 bg-[#FF6B1A]/15 px-2.5 sm:px-3 text-xs font-semibold text-white transition-colors hover:bg-[#FF6B1A]/25 whitespace-nowrap shrink-0'
          }
          aria-label="How to install on iPhone or iPad"
        >
          <Smartphone className="h-4 w-4 text-[#FF6B1A]" />
          <span className={variant === 'hero' ? 'inline' : 'hidden sm:inline'}>Install App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Install on iPhone or iPad"
          >
            <div className="animate-arcade-pop w-full max-w-sm rounded-xl border border-white/10 bg-[#161922] p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-display text-xl font-bold tracking-wide text-white">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#1E222E] text-slate-300 hover:text-white"
                  aria-label="Close install instructions"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-300">
                <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#0E1015] p-3">
                  <Share className="mt-0.5 h-5 w-5 shrink-0 text-[#FF6B1A]" />
                  <div>
                    <span className="font-semibold text-white">1. Tap Share</span>
                    <p className="text-xs text-slate-400">
                      Open the Share menu in your Safari toolbar.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-[#0E1015] p-3">
                  <PlusSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#FF2A4B]" />
                  <div>
                    <span className="font-semibold text-white">2. Add to Home Screen</span>
                    <p className="text-xs text-slate-400">
                      Scroll down, tap Add to Home Screen, then tap Add to play fullscreen offline.
                    </p>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#FF2A4B] to-[#FF6B1A] py-2.5 text-sm font-semibold text-white"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 flex items-center gap-2 rounded-lg border border-[#FFB020]/50 bg-[#161922]/95 px-3 py-2 text-xs font-semibold text-[#FFB020] shadow-lg backdrop-blur-sm"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline Mode · Cached Game Ready</span>
    </div>
  );
}
