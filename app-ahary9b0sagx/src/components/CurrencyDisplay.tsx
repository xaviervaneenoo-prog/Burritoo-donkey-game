import React from 'react';
import { useGameStore } from '../store/gameStore';
import { Coins, Trophy, Target } from 'lucide-react';

export const CurrencyDisplay = () => {
  const { coins, killCount, throwsRemaining } = useGameStore();

  // Combine into a single top bar according to requirement:
  // Ammo Counter -> Health Bar (in HealthBar.tsx) -> Coin Balance
  // So CurrencyDisplay just handles Coins & Kills at the top right now, or we can restructure.
  // Requirement: "Elements displayed left to right in a single row: Ammo Counter, Health Bar, Coin Balance"

  return (
    <div className="absolute top-2 right-2 flex gap-2 pointer-events-auto">
      <div className="bg-purple-500 text-white px-3 py-1.5 rounded-full shadow-lg border border-purple-700 flex items-center gap-1 font-bold text-xs">
        <Trophy className="w-3 h-3" />
        Kills: {killCount}
      </div>
      <div className="bg-yellow-400 text-gray-900 px-3 py-1.5 rounded-full shadow-lg border border-yellow-600 flex items-center gap-1 font-bold text-xs">
        <Coins className="w-3 h-3" />
        {coins}
      </div>
    </div>
  );
};
