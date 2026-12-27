import React from 'react';
import { Sparkles, Play, LogIn, ShieldCheck, MapPin, Trophy, Compass, Gamepad2 } from 'lucide-react';
import { CityQuestLogo, HeroTreasureChest, CoinIcon } from '../common/GameArtwork.jsx';

export default function SplashScreen({ onGetStarted, onLogin, onInstantPlay, onOpenAdmin }) {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-100 via-amber-50 to-purple-100 flex flex-col justify-between">
      {/* Decorative colorful soft blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-gradient-to-br from-blue-400/35 to-teal-300/35 blur-2xl" />
      <div className="pointer-events-none absolute top-20 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-orange-400/30 to-yellow-300/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-gradient-to-br from-purple-400/30 to-rose-300/30 blur-2xl" />

      {/* Animated floating coins & stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-[8%] animate-float">
          <CoinIcon className="w-10 h-10 drop-shadow-md" />
        </div>
        <div className="absolute top-32 right-[10%] animate-float-slow">
          <CoinIcon className="w-12 h-12 drop-shadow-md" />
        </div>
        <div className="absolute bottom-36 left-[12%] animate-float-slow">
          <Sparkles className="w-9 h-9 text-purple-500 drop-shadow" />
        </div>
        <div className="absolute top-1/2 right-[6%] animate-float">
          <div className="w-10 h-10 rounded-2xl bg-yellow-300 rotate-12 shadow-md flex items-center justify-center text-xl">
            ⭐
          </div>
        </div>
        <div className="absolute bottom-44 right-[15%] animate-float">
          <CoinIcon className="w-8 h-8 drop-shadow-md" />
        </div>
        <div className="absolute top-44 left-[22%] hidden sm:flex w-9 h-9 rounded-full bg-coral/90 text-white items-center justify-center shadow-md animate-wiggle" style={{ backgroundColor: '#FF6B6B' }}>
          <MapPin className="w-5 h-5" />
        </div>
      </div>

      {/* Top Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 pt-6 flex items-center justify-between">
        <CityQuestLogo size="md" />
        <button
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-700 bg-white/80 hover:bg-white border-2 border-purple-200 px-3.5 py-2 rounded-full shadow-sm transition"
        >
          <ShieldCheck className="w-4 h-4" />
          <span className="hidden sm:inline">Admin Portal</span>
        </button>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-6 text-center max-w-4xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 bg-white/90 border-2 border-yellow-300 text-amber-800 font-extrabold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-sm mb-4 animate-bounce-pop">
          <Sparkles className="w-4 h-4 text-orange-500" />
          Real-World & Virtual Treasure Hunt Game
        </div>

        {/* Centerpiece Chest Illustration */}
        <div className="relative my-1">
          <div className="animate-float">
            <HeroTreasureChest className="w-60 h-52 sm:w-80 sm:h-68 drop-shadow-2xl mx-auto" open={true} />
          </div>
          {/* Floating badge chips */}
          <div className="absolute -left-2 sm:-left-10 bottom-6 bg-white rounded-2xl px-3 py-1.5 shadow-card border-2 border-teal-200 flex items-center gap-1.5 animate-float-slow">
            <Compass className="w-4 h-4 text-teal-500" />
            <span className="font-display font-bold text-xs text-slate-800">4 World Cities</span>
          </div>
          <div className="absolute -right-2 sm:-right-10 top-6 bg-white rounded-2xl px-3 py-1.5 shadow-card border-2 border-purple-200 flex items-center gap-1.5 animate-float">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="font-display font-bold text-xs text-slate-800">14 Treasures</span>
          </div>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-slate-900 leading-[1.08] mt-1">
          Your City.{' '}
          <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
            Your Adventure.
          </span>
        </h1>
        <p className="text-slate-600 font-bold text-base sm:text-lg max-w-xl mt-3">
          Run through vibrant cities using <b>Arrow Keys / WASD</b>, dash with <b>Space</b>, dodge patrol bots &amp; scooters, grab golden keys, and unlock overflowing treasure chests!
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-7 w-full sm:w-auto">
          <button
            onClick={onInstantPlay}
            className="btn-orange w-full sm:w-auto text-lg px-9 py-4 rounded-2xl"
          >
            <Gamepad2 className="w-6 h-6" />
            PLAY 100 GAMES
          </button>
          <button
            onClick={onGetStarted}
            className="btn-purple w-full sm:w-auto text-lg px-7 py-4 rounded-2xl"
          >
            <Play className="w-5 h-5 fill-white" />
            GET STARTED
          </button>
          <button
            onClick={onLogin}
            className="btn-blue w-full sm:w-auto text-lg px-7 py-4 rounded-2xl"
          >
            <LogIn className="w-5 h-5" />
            LOGIN
          </button>
        </div>

        {/* Highlights row */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4 mt-8 w-full max-w-lg">
          {[
            { label: 'Controls', val: 'WASD / Keys', bg: 'bg-blue-50 border-blue-200 text-blue-700' },
            { label: 'Dash & Dodge', val: 'SPACE Key', bg: 'bg-purple-50 border-purple-200 text-purple-700' },
            { label: 'Mobile Ready', val: 'Touch D-Pad', bg: 'bg-teal-50 border-teal-200 text-teal-700' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border-2 px-3 py-2.5 ${stat.bg} shadow-sm`}>
              <div className="font-display font-bold text-sm sm:text-base">{stat.val}</div>
              <div className="text-[11px] font-extrabold opacity-80">{stat.label}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 text-center pb-5 px-4 text-xs font-bold text-slate-500">
        CITY QUEST • Explore. Discover. Conquer. • Safe Public Exploration Game
      </footer>
    </div>
  );
}
