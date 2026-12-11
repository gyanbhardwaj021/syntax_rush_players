import {
  Moon,
  ShieldCheck,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../context/GameContext';

export function TopHeader() {
  const {
    progress,
    isGuestSession,
    setActiveModal,
    toggleSound,
    toggleTheme,
  } = useGame();

  const isLight = progress.crtEnabled;

  return (
    <header className="neu-raised rounded-2xl px-4 py-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand Zone */}
      <div className="flex items-center gap-3.5 shrink-0">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl neu-raised-sm bg-[#111827] flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src="/assets/aistudio/Gemini_Generated_Image_hv0rpuhv0rpuhv0r_4d7c347a.png"
            alt="SYNTAX RUSH logo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight leading-tight whitespace-nowrap">
            SYNTAX RUSH
          </h1>
          <p
            className="text-xs sm:text-[13px] whitespace-nowrap hidden sm:block mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Competitive Syntax Trainer for Rookie Devs
          </p>
        </div>
      </div>

      {/* Action Keycaps */}
      <nav aria-label="Workspace actions" className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setActiveModal('profile')}
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          title="Account Profile"
        >
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: isGuestSession ? 'var(--amber-warn)' : 'var(--neon-green)' }}
          />
          <span className="max-w-[120px] truncate">{progress.callsign}</span>
          <span className="capitalize" style={{ color: 'var(--text-muted)' }}>
            · {isGuestSession ? 'Guest' : progress.typingSkill ?? 'Intermediate'}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={!progress.soundEnabled}
          aria-label={progress.soundEnabled ? 'Mute arcade sound' : 'Enable arcade sound'}
          className="neu-keycap rounded-xl p-2.5 flex items-center justify-center shrink-0 cursor-pointer min-h-[40px] min-w-[40px]"
          title={progress.soundEnabled ? 'Sound On' : 'Sound Muted'}
        >
          {progress.soundEnabled ? (
            <Volume2 className="w-4 h-4" style={{ color: 'var(--neon-green)' }} />
          ) : (
            <VolumeX className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          )}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-pressed={!isLight}
          aria-label={isLight ? 'Switch to Dark Obsidian theme' : 'Switch to Light Ceramic theme'}
          className="neu-keycap rounded-xl p-2.5 flex items-center justify-center shrink-0 cursor-pointer min-h-[40px] min-w-[40px]"
          title={isLight ? 'Light Ceramic Soft UI' : 'Dark Obsidian Soft UI'}
        >
          {isLight ? (
            <Moon className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          ) : (
            <Sun className="w-4 h-4" style={{ color: 'var(--amber-warn)' }} />
          )}
        </button>
      </nav>
    </header>
  );
}
