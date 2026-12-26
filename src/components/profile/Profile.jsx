import React, { useState } from 'react';
import { Edit3, Save, LogOut, ShieldCheck, Gem, Compass, Award, Star, CheckCircle2 } from 'lucide-react';
import { AvatarBadge, CoinIcon, TreasureIllustration } from '../common/GameArtwork.jsx';
import ProgressBar from '../common/ProgressBar.jsx';
import { AVATARS } from '../../data/avatars.js';
import { getLevelFromXp, RARITY_CONFIG } from '../../data/seedData.js';
import { getAchievementProgress } from '../../data/achievements.js';

export default function Profile({ player, treasures, missions, onUpdateProfile, onLogout, onNavigate }) {
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(player?.username || '');
  const [avatarId, setAvatarId] = useState(player?.avatarId || 'explorer');

  const lvl = getLevelFromXp(player?.xp || 0);
  const collected = treasures.filter((t) => (player?.collectedTreasures || []).includes(t.id));
  const achievements = getAchievementProgress(player, treasures);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  const handleSave = () => {
    if (!username.trim()) return;
    onUpdateProfile({ username: username.trim(), avatarId });
    setEditing(false);
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Profile Hero */}
      <div className="game-card overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-rose-500 p-6 text-white relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <AvatarBadge avatarId={editing ? avatarId : player?.avatarId} size="xl" className="ring-4 ring-white/50" />
              <div>
                <div className="inline-flex items-center gap-1 bg-white/20 px-3 py-0.5 rounded-full text-xs font-extrabold">
                  <Star className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
                  Level {lvl.level} Adventurer
                </div>
                <h1 className="font-display text-3xl font-bold mt-1">{player?.username}</h1>
                <p className="text-sky-100 text-xs font-bold">{player?.email}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setUsername(player?.username || '');
                  setAvatarId(player?.avatarId || 'explorer');
                  setEditing((v) => !v);
                }}
                className="btn-yellow text-sm py-2.5 px-4"
              >
                <Edit3 className="w-4 h-4" />
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
              <button
                onClick={onLogout}
                className="btn-game bg-white/20 hover:bg-white/30 text-white text-sm py-2.5 px-4 border border-white/40"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>

          <div className="mt-5 bg-white/15 rounded-2xl p-3">
            <div className="flex justify-between text-xs font-extrabold mb-1.5">
              <span>Total XP: {player?.xp || 0}</span>
              <span>{lvl.currentXp}/{lvl.nextLevelXp} to Lv.{lvl.level + 1}</span>
            </div>
            <ProgressBar value={lvl.currentXp} max={lvl.nextLevelXp} track="bg-slate-900/25" />
          </div>
        </div>

        {/* Inline Edit Form */}
        {editing && (
          <div className="p-5 bg-sky-50 border-t-2 border-sky-200 space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Update Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={20}
                className="w-full sm:w-80 px-4 py-2.5 rounded-2xl border-2 border-sky-200 focus:border-blue-500 focus:outline-none font-bold bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-2">
                Switch Avatar
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`flex flex-col items-center p-2 rounded-2xl border-2 transition ${
                      avatarId === av.id ? 'border-blue-500 bg-white shadow-md scale-105' : 'border-transparent bg-white/60'
                    }`}
                  >
                    <AvatarBadge avatarId={av.id} size="sm" />
                    <span className="text-[10px] font-bold text-slate-600 mt-1">{av.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
            <button onClick={handleSave} className="btn-blue text-sm py-2.5 px-6">
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Stats Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="game-card p-4 text-center">
          <CoinIcon className="w-8 h-8 mx-auto" />
          <div className="font-display text-2xl font-bold text-amber-600 mt-1">{player?.coins || 0}</div>
          <div className="text-xs font-extrabold text-slate-500">Coins</div>
        </div>
        <div className="game-card p-4 text-center">
          <Gem className="w-7 h-7 mx-auto text-rose-500" />
          <div className="font-display text-2xl font-bold text-rose-600 mt-1">{collected.length}</div>
          <div className="text-xs font-extrabold text-slate-500">Treasures</div>
        </div>
        <div className="game-card p-4 text-center">
          <Compass className="w-7 h-7 mx-auto text-teal-500" />
          <div className="font-display text-2xl font-bold text-teal-600 mt-1">
            {(player?.completedMissions || []).length}/{missions.length}
          </div>
          <div className="text-xs font-extrabold text-slate-500">Missions</div>
        </div>
        <div className="game-card p-4 text-center">
          <Award className="w-7 h-7 mx-auto text-purple-600" />
          <div className="font-display text-2xl font-bold text-purple-600 mt-1">
            {unlockedCount}/{achievements.length}
          </div>
          <div className="text-xs font-extrabold text-slate-500">Badges</div>
        </div>
      </div>

      {/* Collected Treasures Preview */}
      <div className="game-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Your Treasure Collection</h2>
          <button onClick={() => onNavigate('treasures')} className="text-xs font-extrabold text-blue-600 hover:underline">
            Open Full Vault
          </button>
        </div>
        {collected.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {collected.map((t) => {
              const r = RARITY_CONFIG[t.rarity];
              return (
                <div key={t.id} className={`rounded-2xl ${r.bg} border-2 ${r.border} p-3 text-center`}>
                  <TreasureIllustration artId={t.artId} className="w-14 h-14 mx-auto" />
                  <div className="font-display font-bold text-xs text-slate-800 mt-1 truncate">{t.name}</div>
                  <span className={`inline-block mt-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${r.badge}`}>
                    {t.rarity}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm font-bold text-slate-500">No treasures collected yet — head to the Map or Quests to find your first!</p>
        )}
      </div>

      {/* Safety & Privacy Card */}
      <div className="game-card p-5 bg-emerald-50/80 border-emerald-200 flex items-start gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-display font-bold text-emerald-900">Safety & Privacy Controls</h3>
          <p className="text-xs font-bold text-emerald-800/85 mt-1 leading-relaxed">
            Your live GPS location is NEVER shared with other players. GPS is only requested when you tap "Locate Me" on the map, and every challenge supports 100% virtual demo play.
          </p>
          <div className="flex flex-wrap gap-2 mt-2.5 text-[11px] font-extrabold text-emerald-700">
            <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Public Safe Locations Only
            </span>
            <span className="inline-flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" /> Minimal Data Collected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
