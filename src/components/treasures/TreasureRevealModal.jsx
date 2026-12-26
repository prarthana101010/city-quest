import React from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import ConfettiBurst from '../common/ConfettiBurst.jsx';
import { TreasureIllustration, CoinIcon } from '../common/GameArtwork.jsx';
import { RARITY_CONFIG } from '../../data/seedData.js';

export default function TreasureRevealModal({ open, reward, onClose }) {
  if (!open || !reward?.treasure) return null;
  const { treasure, alreadyOwned, xpAwarded, coinsAwarded, missionTitle } = reward;
  const cfg = RARITY_CONFIG[treasure.rarity] || RARITY_CONFIG.Common;

  return (
    <>
      {!alreadyOwned && <ConfettiBurst active={open} count={32} />}
      <Modal
        open={open}
        onClose={onClose}
        title={alreadyOwned ? 'Treasure Already Collected' : 'TREASURE UNLOCKED!'}
        subtitle={missionTitle || treasure.landmark}
        headerGradient={cfg.gradient}
        maxWidth="max-w-md"
      >
        <div className="text-center space-y-4 py-2">
          <div
            className={`w-36 h-36 mx-auto rounded-[2rem] ${cfg.bg} border-4 ${cfg.border} flex items-center justify-center animate-bounce-pop`}
            style={{ boxShadow: `0 18px 40px -10px ${cfg.glow}` }}
          >
            <TreasureIllustration artId={treasure.artId} className="w-28 h-28" />
          </div>

          <div>
            <span className={`inline-block text-xs font-extrabold uppercase px-3 py-1 rounded-full ${cfg.badge}`}>
              {treasure.rarity} Artifact
            </span>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-2">{treasure.name}</h2>
            <p className="text-sm font-semibold text-slate-600 mt-1">{treasure.description}</p>
          </div>

          {alreadyOwned ? (
            <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-3.5 text-xs font-bold text-sky-800 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-teal-600" />
              This treasure is already safe in your vault (duplicate rewards prevented).
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl p-3">
                <div className="font-display text-2xl font-bold text-purple-700">+{xpAwarded}</div>
                <div className="text-xs font-extrabold text-purple-500">XP Earned</div>
              </div>
              <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3 flex flex-col items-center">
                <div className="flex items-center gap-1 font-display text-2xl font-bold text-amber-700">
                  <CoinIcon className="w-6 h-6" />+{coinsAwarded}
                </div>
                <div className="text-xs font-extrabold text-amber-600">Coins Earned</div>
              </div>
            </div>
          )}

          <button onClick={onClose} className="btn-orange w-full text-base py-3.5">
            <Sparkles className="w-5 h-5" />
            {alreadyOwned ? 'Back to Adventure' : 'Add to Treasure Vault!'}
          </button>
        </div>
      </Modal>
    </>
  );
}
