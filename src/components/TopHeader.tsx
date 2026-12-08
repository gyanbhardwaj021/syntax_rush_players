import {
  Bot,
  Code2,
  Map as MapIcon,
  Moon,
  ShieldCheck,
  Sun,
  Terminal,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { countClearedLevels } from '../utils/formulas';

export function TopHeader() {
  const {
    progress,
    isGuestSession,
    setActiveModal,
    toggleSound,
    toggleTheme,
    supabase,
  } = useGame();

  const clearedCount = countClearedLevels(progress);
  const isLight = progress.crtEnabled;

  return (
    <header className="neu-raised rounded-2xl px-4 py-3 sm:px-6 sm:py-3.5 flex flex-wrap items-center justify-between gap-4">
      {/* Brand Zone */}
      <div className="flex items-center gap-3 shrink-0">
        <div
          className="w-10 h-10 rounded-xl neu-raised-sm flex items-center justify-center shrink-0"
          style={{ color: 'var(--accent-primary)' }}
          aria-hidden="true"
        >
          <Code2 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">
            SYNTAX RUSH
          </h1>
          <p
            className="text-xs whitespace-nowrap hidden sm:block"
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
          onClick={() => setActiveModal('gate')}
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          title="Account Access Gate"
        >
          <ShieldCheck
            className="w-4 h-4 shrink-0"
            style={{ color: isGuestSession ? 'var(--amber-warn)' : 'var(--neon-green)' }}
          />
          <span className="max-w-[120px] truncate">{progress.callsign}</span>
          <span style={{ color: 'var(--text-muted)' }}>
            {isGuestSession ? '· Guest' : '· Verified'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('coach')}
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <Bot className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <span>AI Coach</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('map')}
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <MapIcon className="w-4 h-4 shrink-0" style={{ color: 'var(--cyber-cyan)' }} />
          <span>Map</span>
          <span className="font-code tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {clearedCount}/180
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('rivals')}
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
        >
          <Trophy className="w-4 h-4 shrink-0" style={{ color: 'var(--amber-warn)' }} />
          <span>Rank</span>
        </button>

        <button
          type="button"
          onClick={() =>
            document
              .getElementById('compiler-section')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          className="neu-keycap rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          title="Jump to Compiler Lab"
        >
          <Terminal className="w-4 h-4 shrink-0" style={{ color: 'var(--neon-green)' }} />
          <span>Compiler</span>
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
