import React from 'react';
import { useGameStore } from '../store/gameStore';
import { Play } from 'lucide-react';
import { audioService } from '../game/audio';

export const MainMenu = () => {
  const { gameState, startGame } = useGameStore();

  if (gameState !== 'MENU') return null;

  return (
    <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-red-500 to-pink-500 flex items-center justify-center pointer-events-auto z-50">
      <div className="text-center space-y-8 p-8">
        <div className="space-y-4">
          <h1 className="text-8xl font-black text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] tracking-wider animate-pulse">
            🌯 BURRITO BLITZ 🌯
          </h1>
          <p className="text-2xl text-white/90 font-bold drop-shadow-lg">
            Click to throw burritos at the enemy!
          </p>
        </div>
        
        <button
          onClick={() => {
            audioService.init();
            startGame();
          }}
          className="bg-white text-orange-600 px-12 py-6 rounded-full font-black text-3xl hover:bg-orange-100 transition-all transform hover:scale-110 shadow-2xl flex items-center gap-4 mx-auto group"
        >
          <Play className="w-10 h-10 group-hover:translate-x-2 transition-transform" />
          START GAME
        </button>
        
        <div className="text-white/80 text-lg space-y-2 mt-8">
          <p>💰 Earn coins by defeating enemies</p>
          <p>⚡ Unlock powerful burrito upgrades</p>
          <p>🎯 Click anywhere to throw!</p>
        </div>
      </div>
    </div>
  );
};
