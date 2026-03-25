import React from 'react';
import { useGameStore } from '../store/gameStore';
import { Target } from 'lucide-react';

export const HealthBar = () => {
  const { enemyHp, maxHp, throwsRemaining, maxThrows } = useGameStore();

  const percentage = Math.max(0, Math.min(100, (enemyHp / maxHp) * 100));

  // "Elements displayed left to right in a single row: Ammo Counter, Health Bar, Coin Balance"
  // Let's place Ammo and Health together in the top center/left area to match requirements

  return (
    <div className="absolute top-2 left-2 flex items-center gap-4 pointer-events-auto">
      {/* Ammo Counter */}
      <div className="bg-red-500 text-white px-3 py-1.5 rounded-full shadow-lg border border-red-700 flex items-center gap-1 font-bold text-xs">
        <Target className="w-3 h-3" />
        Burritos: {throwsRemaining} / {maxThrows}
      </div>

      {/* Health Bar */}
      <div className="flex flex-col items-center w-[250px]">
        <div className="h-3 w-full bg-gray-800 rounded-full border border-white shadow-lg overflow-hidden relative">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-green-500 transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <div className="text-white font-bold mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] text-[10px] tracking-wider uppercase font-mono">
          HP: {Math.round(enemyHp)} / {maxHp}
        </div>
      </div>
    </div>
  );
};
