import React from 'react';
import { useGameStore, ENEMY_NAMES } from '../store/gameStore';
import { Trophy, ArrowRight, Coins } from 'lucide-react';

export const VictoryOverlay = () => {
  const { gameState, killCount, coins, nextEnemy } = useGameStore();

  if (gameState !== 'VICTORY') return null;

  const reward = Math.min(200, 50 + (killCount - 1) * 10);
  const isFinalBoss = killCount === 26; // After defeating Heston

  return (
    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center pointer-events-auto z-50">
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-8 rounded-2xl shadow-2xl border-4 border-yellow-600 text-center max-w-md transform scale-100 animate-bounce-in">
        <Trophy className={`mx-auto mb-4 text-white drop-shadow-lg ${isFinalBoss ? 'w-32 h-32 text-yellow-200 animate-pulse' : 'w-24 h-24'}`} />
        
        <h1 className="text-4xl font-black text-white mb-2 drop-shadow-lg">
          {isFinalBoss ? 'GAME COMPLETED!' : 'VICTORY!'}
        </h1>
        
        <p className="text-xl text-white/90 mb-6">
          You defeated {useGameStore.getState().killCount - 1 < 0 ? 'the boss' : ENEMY_NAMES[useGameStore.getState().killCount - 1] || 'the boss'}!
        </p>

        {isFinalBoss && (
            <p className="text-sm font-bold text-yellow-100 mb-6 bg-black/30 p-2 rounded">
                The diarrhea donkey reigns supreme! Thanks for playing!
            </p>
        )}
        
        <div className="bg-white/20 backdrop-blur-md rounded-lg p-4 mb-6 space-y-2">
          <div className="flex items-center justify-center gap-2 text-white font-bold text-lg">
            <Coins className="w-6 h-6" />
            Reward: +{reward} Coins
          </div>
          <div className="text-white/80 text-sm">
            Total Kills: {killCount}
          </div>
          <div className="text-white/80 text-sm">
            Total Coins: {coins}
          </div>
        </div>
        
        <button
          onClick={nextEnemy}
          className="bg-white text-orange-600 px-8 py-4 rounded-full font-black text-xl hover:bg-orange-100 transition-all transform hover:scale-105 shadow-lg flex items-center gap-2 mx-auto"
        >
          {isFinalBoss ? 'Play Again' : 'Next Enemy'}
          <ArrowRight className="w-6 h-6" />
        </button>
        
        <p className="text-white/70 text-sm mt-4">
          Next HP: {100 + killCount * 50}
        </p>
      </div>
    </div>
  );
};
