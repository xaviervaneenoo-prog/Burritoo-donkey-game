import React, { useRef, useEffect } from 'react';
import Phaser from 'phaser';
import { PhaserGame, IRefPhaserGame } from './components/PhaserGame';
import { MainMenu } from './components/MainMenu';
import { CurrencyDisplay } from './components/CurrencyDisplay';
import { HealthBar } from './components/HealthBar';
import { UpgradePanel } from './components/UpgradePanel';
import { VictoryOverlay } from './components/VictoryOverlay';
import { DefeatOverlay } from './components/DefeatOverlay';
import { useGameStore } from './store/gameStore';
import Preloader from './game/scenes/Preloader';
import GameScene from './game/scenes/GameScene';

import { EnemyNameDisplay } from './components/EnemyNameDisplay';

function App() {
  const phaserRef = useRef<IRefPhaserGame>(null);
  const gameState = useGameStore((state) => state.gameState);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 1200,
    height: 800,
    backgroundColor: '#87CEEB',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [Preloader, GameScene],
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-900">
      {/* Phaser Game Canvas */}
      <PhaserGame ref={phaserRef} config={config} className="max-w-screen max-h-screen" />
      
      {/* React UI Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        <MainMenu />
        
        {gameState === 'PLAYING' && (
          <>
            <EnemyNameDisplay />
            <CurrencyDisplay />
            <HealthBar />
            <UpgradePanel />
          </>
        )}
        
        <VictoryOverlay />
        <DefeatOverlay />
      </div>
    </div>
  );
}

export default App;
