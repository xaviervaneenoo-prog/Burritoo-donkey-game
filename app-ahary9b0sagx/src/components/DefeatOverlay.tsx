import React from 'react';
import { useGameStore, ENEMY_NAMES } from '../store/gameStore';
import { Frown, RefreshCw } from 'lucide-react';

export const DefeatOverlay = () => {
  const { gameState, nextEnemy, killCount } = useGameStore(); // nextEnemy effectively resets the level HP/ammo

  if (gameState !== 'DEFEAT') return null;

  const currentEnemyName = ENEMY_NAMES[killCount] || 'The Final Boss';

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center pointer-events-auto z-50">
      <div className="bg-gradient-to-br from-red-500 to-purple-600 p-8 rounded-2xl shadow-2xl border-4 border-red-700 text-center max-w-md transform scale-100 animate-bounce-in">
        <Frown className="w-24 h-24 mx-auto mb-4 text-white drop-shadow-lg" />
        
        <h1 className="text-4xl font-black text-white mb-2 drop-shadow-lg">
          OUT OF BURRITOS!
        </h1>
        
        <p className="text-xl text-white/90 mb-6">
          {currentEnemyName} survived...
        </p>
        
        <button
          onClick={nextEnemy}
          className="bg-white text-red-600 px-8 py-4 rounded-full font-black text-xl hover:bg-red-100 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2 mx-auto"
        >
          <RefreshCw className="w-6 h-6" />
          Retry Level
        </button>
      </div>
    </div>
  );
};
