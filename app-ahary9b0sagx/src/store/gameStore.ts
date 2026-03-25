import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type BurritoTier = {
  id: number;
  name: string;
  damage: number;
  cost: number;
  description: string;
  color: number;
  ability: 'none' | 'burn' | 'scatter' | 'explosive' | 'pierce' | 'freeze' | 'lightning' | 'poison';
};

export const BURRITO_TIERS: Record<number, BurritoTier> = {
  1: { id: 1, name: 'Classic Burrito', damage: 5, cost: 0, description: 'Basic burrito. No special ability.', color: 0xD2691E, ability: 'none' },
  2: { id: 2, name: 'Fire Burrito', damage: 10, cost: 100, description: 'Burns enemy for extra damage over time.', color: 0xFF4500, ability: 'burn' },
  3: { id: 3, name: 'Scatter Burrito', damage: 8, cost: 250, description: 'Splits into 3 projectiles on throw.', color: 0xFFD700, ability: 'scatter' },
  4: { id: 4, name: 'Explosive Burrito', damage: 30, cost: 500, description: 'Massive explosion on impact.', color: 0xFF6347, ability: 'explosive' },
  5: { id: 5, name: 'Ice Burrito', damage: 15, cost: 800, description: 'Freezes enemy, slowing movement.', color: 0x00BFFF, ability: 'freeze' },
  6: { id: 6, name: 'Lightning Burrito', damage: 25, cost: 1200, description: 'Instant hit with electric shock.', color: 0xFFFF00, ability: 'lightning' },
  7: { id: 7, name: 'Poison Burrito', damage: 12, cost: 1600, description: 'Poisons enemy with stacking DoT.', color: 0x32CD32, ability: 'poison' },
  8: { id: 8, name: 'Galaxy Burrito', damage: 50, cost: 2500, description: 'Ultimate cosmic power.', color: 0x9370DB, ability: 'pierce' },
};

export const ENEMY_NAMES = [
  'Tyler Vitelli the Donkey',
  'Franklin D. Roosevelt the Donkey',
  'Eminem the Donkey',
  'Joe Biden the Donkey',
  'Snoop Dogg the Donkey',
  'Barack Obama the Donkey',
  'Louisayy the Donkey',
  'Ronald Reagan the Donkey',
  'Mr Beast the Donkey',
  'Jay Z the Donkey',
  'Tupac the Donkey',
  'Donald Trump the Donkey',
  'Dr Dre the Donkey',
  'Ryan Trahan the Donkey',
  'Nas the Donkey',
  'Kendrick Lamar the Donkey',
  'Thomas Jefferson the Donkey',
  'Kanye West the Donkey',
  'George Washington the Donkey',
  'Fifty Cent the Donkey',
  'P Diddy the Donkey',
  'John F. Kennedy the Donkey',
  'Lil Wayne the Donkey',
  'Theodore Roosevelt the Donkey',
  'Abraham Lincoln the Donkey',
  'Heston'
];

export type GameState = {
  gameState: 'MENU' | 'PLAYING' | 'VICTORY' | 'DEFEAT' | 'CUTSCENE';
  coins: number;
  killCount: number;
  equippedTier: number;
  unlockedTiers: number[];
  enemyHp: number;
  maxHp: number;
  throwsRemaining: number;
  maxThrows: number;
  
  // Actions
  startGame: () => void;
  dealDamage: (amount?: number) => void;
  equipTier: (tierId: number) => void;
  buyTier: (tierId: number) => void;
  nextEnemy: () => void;
  useThrow: () => boolean; // Returns false if no throws left
  refundThrow: () => void; // Gives a throw back if missed
  resetProgress: () => void; // Optional for debugging
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      gameState: 'MENU',
      coins: 0,
      killCount: 0,
      equippedTier: 1,
      unlockedTiers: [1],
      enemyHp: 100,
      maxHp: 100,
      throwsRemaining: 0,
      maxThrows: 0,

      startGame: () => {
        const maxThrows = 40; // Starting throws (increased for ease)
        set({ 
          gameState: 'PLAYING',
          throwsRemaining: maxThrows,
          maxThrows: maxThrows
        });
      },

      useThrow: () => {
        const state = get();
        if (state.throwsRemaining <= 0) return false;
        set({ throwsRemaining: state.throwsRemaining - 1 });
        return true;
      },

      dealDamage: (amount?: number) => set((state) => {
        if (state.gameState !== 'PLAYING') return state;

        const damage = amount ?? BURRITO_TIERS[state.equippedTier].damage;
        const newHp = Math.max(0, state.enemyHp - damage);
        
        if (newHp === 0) {
          // Calculate rewards
          const reward = Math.min(200, 50 + state.killCount * 10);
          const isHeston = state.killCount === 25;
          
          return {
            enemyHp: 0,
            gameState: isHeston ? 'CUTSCENE' : 'VICTORY', // Set to CUTSCENE if Heston
            coins: state.coins + reward,
            killCount: state.killCount + 1,
          };
        }
        
        // Check if out of throws
        if (state.throwsRemaining === 0 && newHp > 0) {
          return {
            enemyHp: newHp,
            gameState: 'DEFEAT'
          };
        }
        
        return { enemyHp: newHp };
      }),

      equipTier: (tierId) => set((state) => {
        if (state.unlockedTiers.includes(tierId)) {
          return { equippedTier: tierId };
        }
        return state;
      }),

      buyTier: (tierId) => set((state) => {
        const tier = BURRITO_TIERS[tierId];
        if (!state.unlockedTiers.includes(tierId) && state.coins >= tier.cost) {
          return {
            coins: state.coins - tier.cost,
            unlockedTiers: [...state.unlockedTiers, tierId],
            equippedTier: tierId // Auto equip upon purchase
          };
        }
        return state;
      }),

      nextEnemy: () => set((state) => {
        // If it was a defeat, retry the current enemy.
        if (state.gameState === 'DEFEAT') {
          return {
            gameState: 'PLAYING',
            enemyHp: state.maxHp,
            throwsRemaining: state.maxThrows
          };
        }

        // If we are at killCount >= 26, it means the player clicked "Play Again" after defeating Heston.
        // We should reset the game loop but keep upgrades/coins.
        if (state.killCount >= 26) {
          const resetHp = 100;
          const currentTierDamage = BURRITO_TIERS[state.equippedTier].damage;
          let calculatedThrows = Math.ceil(resetHp / currentTierDamage) * 2;
          calculatedThrows = Math.max(10, Math.min(40, calculatedThrows));

          return {
            gameState: 'PLAYING',
            killCount: 0,
            maxHp: resetHp,
            enemyHp: resetHp,
            throwsRemaining: calculatedThrows,
            maxThrows: calculatedThrows
          };
        }

        // Check if next enemy is Heston (final boss)
        const isHeston = state.killCount === 25; // Heston is at index 25 in ENEMY_NAMES
        
        if (isHeston) {
          return {
            gameState: 'PLAYING',
            maxHp: 1,
            enemyHp: 1,
            throwsRemaining: 10,
            maxThrows: 10
          };
        }

        const newMaxHp = 100 + (state.killCount * 50);
        
        // Calculate throw limit based on requirement: ceil(enemy HP / current tier base damage) * 2, min 10, max 40
        const currentTierDamage = BURRITO_TIERS[state.equippedTier].damage;
        let calculatedThrows = Math.ceil(newMaxHp / currentTierDamage) * 2;
        calculatedThrows = Math.max(10, Math.min(40, calculatedThrows));
        
        return {
          gameState: 'PLAYING',
          maxHp: newMaxHp,
          enemyHp: newMaxHp,
          throwsRemaining: calculatedThrows,
          maxThrows: calculatedThrows
        };
      }),

      refundThrow: () => set((state) => ({
        throwsRemaining: Math.min(state.maxThrows, state.throwsRemaining + 1)
      })),

      resetProgress: () => set({
        gameState: 'MENU',
        coins: 0,
        killCount: 0,
        equippedTier: 1,
        unlockedTiers: [1],
        enemyHp: 100,
        maxHp: 100,
        throwsRemaining: 0,
        maxThrows: 0,
      })
    }),
    {
      name: 'burrito-blitz-storage',
      partialize: (state) => ({
        coins: state.coins,
        killCount: state.killCount,
        equippedTier: state.equippedTier,
        unlockedTiers: state.unlockedTiers,
        enemyHp: state.enemyHp > 0 ? state.enemyHp : (100 + state.killCount * 50),
        maxHp: state.maxHp,
        throwsRemaining: state.throwsRemaining,
        maxThrows: state.maxThrows
      }),
    }
  )
);
