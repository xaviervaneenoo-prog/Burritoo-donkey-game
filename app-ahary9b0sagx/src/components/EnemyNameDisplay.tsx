import React from 'react';
import { useGameStore, ENEMY_NAMES } from '../store/gameStore';

export const EnemyNameDisplay = () => {
  const { killCount } = useGameStore();

  const enemyName = ENEMY_NAMES[killCount] || 'The Final Boss';

  return (
    <div className="absolute top-8 left-1/2 transform -translate-x-1/2 pointer-events-auto">
      <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full shadow-lg border border-white/50 font-bold text-sm tracking-wide uppercase">
        {enemyName}
      </div>
    </div>
  );
};
