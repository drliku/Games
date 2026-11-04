import { useRef } from 'react';
import { useGame } from './game/store';
import { loadEnvironment, sim } from './game/sim';
import { GameCanvas } from './scene/GameCanvas';
import { HUD } from './ui/HUD';
import { useInput } from './ui/useInput';
import { StartScreen } from './ui/StartScreen';
import { CatchScreen } from './ui/CatchScreen';
import { Encyclopedia } from './ui/Encyclopedia';
import { EnvironmentPanel, EquipmentPanel, SettingsPanel } from './ui/Panels';
import { MobileControls } from './ui/MobileControls';

// build the default world up front so the start screen has a living backdrop
if (!sim.terrain) {
  const g = useGame.getState();
  loadEnvironment(g.environment, g.quality, 0);
}

export default function App() {
  const container = useRef<HTMLDivElement>(null);
  useInput(container);
  const started = useGame((s) => s.started);
  const panel = useGame((s) => s.panel);
  const touch = useGame((s) => s.touch);

  return (
    <div className="fixed inset-0 overflow-hidden bg-navy-900 font-sans">
      <div ref={container} className="absolute inset-0 touch-none">
        <GameCanvas />
      </div>
      {started && (
        <>
          <HUD />
          {touch && <MobileControls />}
          <CatchScreen />
          {panel === 'equipment' && <EquipmentPanel />}
          {panel === 'settings' && <SettingsPanel />}
          {panel === 'environments' && <EnvironmentPanel />}
        </>
      )}
      {!started && <StartScreen />}
      {panel === 'encyclopedia' && <Encyclopedia />}
    </div>
  );
}

if (import.meta.env.DEV) {
  (window as unknown as { __sim: typeof sim; __game: typeof useGame }).__sim = sim;
  (window as unknown as { __game: typeof useGame }).__game = useGame;
}

if (import.meta.env.DEV) {
  // advance the simulation without rendering (useful when the tab is in the background)
  (window as unknown as { __step: (sec: number) => void }).__step = async (sec: number) => {
    const { updateFishing } = await import('./game/systems/fishing');
    const { updateFish } = await import('./game/systems/fishAI');
    const dt = 1 / 30;
    for (let t = 0; t < sec; t += dt) {
      sim.time += dt;
      updateFishing(dt);
      updateFish(dt);
    }
  };
}
