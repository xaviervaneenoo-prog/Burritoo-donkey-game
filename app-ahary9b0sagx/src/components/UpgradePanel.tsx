import React from 'react';
import { useGameStore, BURRITO_TIERS } from '../store/gameStore';
import { Lock, Coins } from 'lucide-react';
import { audioService } from '../game/audio';

export const UpgradePanel = () => {
  const { coins, unlockedTiers, equippedTier, buyTier, equipTier } = useGameStore();

  return (
    <div className="absolute top-12 right-2 w-64 max-h-[85vh] flex flex-col bg-white/90 backdrop-blur-md p-3 rounded-xl shadow-xl border border-orange-300 pointer-events-auto">
      <h2 className="text-lg font-bold text-orange-600 mb-2 shrink-0 text-center">
        Burrito Arsenal
      </h2>
      
      <div className="space-y-2 overflow-y-auto pr-1 pb-1 custom-scrollbar">
        {Object.values(BURRITO_TIERS).map((tier) => {
          const isUnlocked = unlockedTiers.includes(tier.id);
          const isEquipped = equippedTier === tier.id;
          const canAfford = coins >= tier.cost;

          return (
            <div
              key={tier.id}
              className={`p-2 rounded-lg border transition-all ${
                isEquipped
                  ? 'border-orange-500 bg-orange-100 shadow-md transform scale-105'
                  : 'border-gray-200 bg-white hover:border-orange-300 cursor-pointer'
              } ${!isUnlocked && !canAfford ? 'opacity-50' : ''}`}
              onClick={() => {
                if (isUnlocked) {
                  equipTier(tier.id);
                  audioService.playCoin();
                } else if (canAfford) {
                  buyTier(tier.id);
                  audioService.playCoin();
                }
              }}
            >
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: `#${tier.color.toString(16).padStart(6, '0')}` }}
                  />
                  <span className="font-bold text-gray-800 text-sm">{tier.name}</span>
                </div>
                {!isUnlocked ? (
                  <span className="flex items-center gap-1 text-sm font-semibold text-yellow-600">
                    <Coins className="w-4 h-4" /> {tier.cost}
                  </span>
                ) : (
                  isEquipped && <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full font-bold">EQUIPPED</span>
                )}
              </div>
              
              <div className="text-xs text-gray-600 mb-1">{tier.description}</div>
              
              <div className="flex justify-between items-center text-[10px] font-semibold">
                <span className="text-red-500">Damage: {tier.damage}</span>
                {!isUnlocked && !canAfford && (
                  <span className="text-gray-500 flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Locked
                  </span>
                )}
                {!isUnlocked && canAfford && (
                  <button className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 transition-colors">
                    Unlock
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
