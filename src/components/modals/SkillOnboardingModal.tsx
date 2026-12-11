import { useEffect, useState } from 'react';
import { Check, Gauge, Sparkles, Zap } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import type { TypingSkillLevel } from '../../types/game';
import { TYPING_SKILL_STAGES } from '../../utils/formulas';

function StageGlyph({ id, selected }: { id: TypingSkillLevel; selected: boolean }) {
  const color = selected ? 'var(--accent-primary)' : 'var(--text-muted)';
  if (id === 'rookie') return <Sparkles className="w-5 h-5 shrink-0" style={{ color }} />;
  if (id === 'pro') return <Zap className="w-5 h-5 shrink-0" style={{ color }} />;
  return <Gauge className="w-5 h-5 shrink-0" style={{ color }} />;
}

export function SkillOnboardingModal() {
  const { activeModal, setActiveModal, progress, setTypingSkill } = useGame();
  const [selectedStage, setSelectedStage] = useState<TypingSkillLevel>('rookie');

  useEffect(() => {
    if (activeModal === 'skill') {
      setSelectedStage('rookie');
    }
  }, [activeModal]);

  if (activeModal !== 'skill') return null;

  const handleConfirm = () => {
    setTypingSkill(selectedStage);
    setActiveModal(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'color-mix(in srgb, var(--bg-base) 76%, rgba(0,0,0,0.48))' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-onboarding-title"
    >
      <div className="neu-raised rounded-2xl w-full max-w-lg p-6 flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
            Welcome, {progress.callsign}
          </p>
          <h2 id="skill-onboarding-title" className="font-display text-xl font-bold">
            How experienced are you at code typing?
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Choose your typing stage to configure countdown timers. You can adjust this anytime from your account profile.
          </p>
        </div>

        <div className="flex flex-col gap-3" role="radiogroup" aria-label="Select typing stage">
          {TYPING_SKILL_STAGES.map((stage) => {
            const isSelected = selectedStage === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setSelectedStage(stage.id)}
                className={`rounded-xl p-4 text-left flex items-start gap-3.5 cursor-pointer transition-all min-h-[72px] ${
                  isSelected ? 'neu-inset active-lang' : 'neu-keycap'
                }`}
              >
                <div className="mt-0.5">
                  <StageGlyph id={stage.id} selected={isSelected} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm sm:text-base font-bold">
                      {stage.label}{' '}
                      <span className="font-normal text-xs" style={{ color: 'var(--text-muted)' }}>
                        · {stage.tagline}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--neon-green)' }} />
                    )}
                  </div>
                  <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {stage.timerRule}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="neu-keycap rounded-xl py-3 px-5 text-sm font-bold cursor-pointer min-h-[46px]"
          style={{ color: 'var(--accent-primary)' }}
        >
          Start Practicing as {TYPING_SKILL_STAGES.find((s) => s.id === selectedStage)?.label}
        </button>
      </div>
    </div>
  );
}
