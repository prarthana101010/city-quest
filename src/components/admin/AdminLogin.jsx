import React, { useState } from 'react';
import { ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { CityQuestLogo } from '../common/GameArtwork.jsx';

export default function AdminLogin({ onLogin, onBack }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onLogin({ username, password });
    } catch (err) {
      setError(err.message || 'Invalid admin login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-adventure-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-slate-700 bg-white px-3.5 py-2 rounded-full border-2 border-slate-200 hover:bg-sky-50"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Game
          </button>
          <CityQuestLogo size="sm" />
        </div>

        <div className="game-card overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 p-6 text-white text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-2">
              <ShieldCheck className="w-9 h-9 text-yellow-300" />
            </div>
            <h1 className="font-display text-2xl font-bold">QuestMaster Admin Portal</h1>
            <p className="text-xs font-bold text-indigo-100 mt-1">
              Manage missions, puzzles, treasure drops & player stats
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Admin Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-slate-500 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="questadmin2026"
                className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold"
                required
              />
            </div>

            {error && (
              <div className="bg-rose-50 border-2 border-rose-200 text-rose-700 text-xs font-bold px-3.5 py-2.5 rounded-2xl">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-purple w-full py-3.5">
              <Lock className="w-4 h-4" />
              {loading ? 'Verifying...' : 'Enter Admin Dashboard'}
            </button>

            <div className="bg-sky-50 border border-sky-200 rounded-2xl p-3 text-center text-xs font-bold text-sky-800">
              Demo Login: <span className="font-extrabold">admin</span> /{' '}
              <span className="font-extrabold">questadmin2026</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
