/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { usePointerLight } from './hooks/usePointerLight';
import { GameProvider } from './context/GameContext';
import { TopHeader } from './components/TopHeader';
import { ModeBar } from './components/ModeBar';
import { MapRankBar } from './components/MapRankBar';
import { CodeOutputPanel } from './components/CodeOutputPanel';
import { CountdownBar } from './components/CountdownBar';
import { CodingArena } from './components/CodingArena';
import { ArenaCoachDock } from './components/ArenaCoachDock';
import { PlayerGateModal } from './components/modals/PlayerGateModal';
import { AccountProfileModal } from './components/modals/AccountProfileModal';
import { SkillOnboardingModal } from './components/modals/SkillOnboardingModal';
import { LevelMapModal } from './components/modals/LevelMapModal';
import { QuestionBankModal } from './components/modals/QuestionBankModal';
import { RankRivalsModal } from './components/modals/RankRivalsModal';
import { SupabaseModal } from './components/modals/SupabaseModal';
import { AiCoachModal } from './components/modals/AiCoachModal';
import { NotesModal } from './components/modals/NotesModal';

export default function App() {
  usePointerLight();

  return (
    <GameProvider>
      <div className="min-h-screen w-full py-4 px-3 sm:py-6 sm:px-6 lg:px-8 relative overflow-x-hidden">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div
            className="pointer-aura"
          />
          <div
            className="ambient-orb ambient-orb-1 absolute -top-28 -left-24 w-96 h-96 rounded-full blur-3xl opacity-70"
            style={{ background: 'var(--bg-mesh-1)' }}
          />
          <div
            className="ambient-orb ambient-orb-2 absolute top-1/4 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-65"
            style={{ background: 'var(--bg-mesh-2)' }}
          />
          <div
            className="ambient-orb ambient-orb-3 absolute -bottom-32 left-1/3 w-[26rem] h-[26rem] rounded-full blur-3xl opacity-60"
            style={{ background: 'var(--bg-mesh-3)' }}
          />
        </div>

        <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 relative items-stretch">
          <div className="lg:col-span-12">
            <TopHeader />
          </div>

          <div className="lg:col-span-12">
            <ModeBar />
          </div>

          <div className="lg:col-span-8 flex flex-col gap-4 sm:gap-5 min-w-0">
            <CountdownBar />
            <CodingArena />
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4 sm:gap-5 min-w-0">
            <MapRankBar />
            <div className="flex-1 min-h-0">
              <CodeOutputPanel />
            </div>
          </div>

          <div className="lg:col-span-12">
            <ArenaCoachDock />
          </div>
        </main>

        <PlayerGateModal />
        <AccountProfileModal />
        <SkillOnboardingModal />
        <LevelMapModal />
        <QuestionBankModal />
        <RankRivalsModal />
        <SupabaseModal />
        <AiCoachModal />
        <NotesModal />
      </div>
    </GameProvider>
  );
}
