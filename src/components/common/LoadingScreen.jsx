import React from 'react';
import { HeroTreasureChest } from './GameArtwork.jsx';

export default function LoadingScreen({ message = 'Preparing your city adventure...' }) {
  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-blue-500 via-purple-500 to-teal-400 flex flex-col items-center justify-center p-6 text-center">
      <div className="animate-chest-shake">
        <HeroTreasureChest className="w-40 h-40 drop-shadow-2xl" open={false} />
      </div>
      <h2 className="font-display text-3xl font-bold text-white mt-3 drop-shadow">
        CITY QUEST
      </h2>
      <p className="text-sky-100 font-bold mt-1">{message}</p>
      <div className="w-52 h-3 bg-white/25 rounded-full overflow-hidden mt-5">
        <div className="h-full w-3/4 bg-yellow-300 rounded-full striped-bar" />
      </div>
    </div>
  );
}
