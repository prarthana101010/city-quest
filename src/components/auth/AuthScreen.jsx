import React, { useState } from 'react';
import { ArrowLeft, Sparkles, LogIn, UserPlus, Rocket } from 'lucide-react';
import { CityQuestLogo, AvatarBadge } from '../common/GameArtwork.jsx';
import { AVATARS } from '../../data/avatars.js';

export default function AuthScreen({ initialMode = 'signup', onBack, onSignup, onLogin }) {
  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarId, setAvatarId] = useState('explorer');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!username.trim()) throw new Error('Pick a fun explorer username!');
        await onSignup({
          username: username.trim(),
          email: email.trim() || `${username.trim().toLowerCase().replace(/\s+/g, '')}@cityquest.app`,
          password: password || 'play',
          avatarId,
        });
      } else {
        if (!email.trim()) throw new Error('Enter your username or email.');
        await onLogin({ identifier: email.trim(), password: password || 'play' });
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoQuickStart = async () => {
    setError('');
    setLoading(true);
    try {
      await onLogin({ identifier: 'demo@cityquest.app', password: 'play' });
    } catch {
      await onSignup({
        username: `Explorer${Math.floor(Math.random() * 900 + 100)}`,
        email: `demo${Date.now()}@cityquest.app`,
        password: 'play',
        avatarId: 'fox',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-adventure-pattern flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-display font-bold text-sm text-slate-700 bg-white px-3.5 py-2 rounded-full border-2 border-slate-200 hover:bg-sky-50 transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <CityQuestLogo size="sm" />
        </div>

        <div className="game-card overflow-hidden">
          {/* Colorful Header Banner */}
          <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-teal-500 p-6 text-white text-center relative">
            <div className="flex justify-center mb-2">
              <AvatarBadge avatarId={avatarId} size="lg" className="ring-4 ring-white/50" />
            </div>
            <h2 className="font-display text-2xl font-bold">
              {mode === 'signup' ? 'Create Explorer Profile' : 'Welcome Back, Scout!'}
            </h2>
            <p className="text-sky-100 text-xs font-bold mt-1">
              {mode === 'signup'
                ? 'Start with 100 FREE bonus adventure coins!'
                : 'Continue collecting treasures & unlocking badges'}
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {/* Tabs */}
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => { setMode('signup'); setError(''); }}
                className={`py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 transition ${
                  mode === 'signup' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                <UserPlus className="w-4 h-4" /> Sign Up
              </button>
              <button
                type="button"
                onClick={() => { setMode('login'); setError(''); }}
                className={`py-2.5 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 transition ${
                  mode === 'login' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500'
                }`}
              >
                <LogIn className="w-4 h-4" /> Login
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                      Explorer Username
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. SkyHunter, StarScout"
                      maxLength={20}
                      className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none font-bold text-slate-800 bg-slate-50/70"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                      Choose Your Avatar
                    </label>
                    <div className="grid grid-cols-4 gap-2.5">
                      {AVATARS.map((av) => (
                        <button
                          key={av.id}
                          type="button"
                          onClick={() => setAvatarId(av.id)}
                          className={`flex flex-col items-center p-2 rounded-2xl border-2 transition ${
                            avatarId === av.id
                              ? 'border-blue-500 bg-blue-50 scale-105 shadow-md'
                              : 'border-slate-200 bg-white hover:border-sky-300'
                          }`}
                        >
                          <AvatarBadge avatarId={av.id} size="sm" />
                          <span className="text-[10px] font-extrabold text-slate-600 mt-1 truncate w-full text-center">
                            {av.name.split(' ')[0]}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  {mode === 'signup' ? 'Email (optional for demo)' : 'Username or Email'}
                </label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={mode === 'signup' ? 'you@cityquest.app' : 'demo@cityquest.app'}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold text-slate-800 bg-slate-50/70"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Create a password (demo default: play)' : 'play'}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-500 focus:outline-none font-bold text-slate-800 bg-slate-50/70"
                />
              </div>

              {error && (
                <div className="bg-rose-50 border-2 border-rose-200 text-rose-700 font-bold text-xs px-3.5 py-2.5 rounded-2xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`${mode === 'signup' ? 'btn-orange' : 'btn-purple'} w-full text-base py-3.5`}
              >
                <Rocket className="w-5 h-5" />
                {loading
                  ? 'Launching...'
                  : mode === 'signup'
                  ? 'Create Profile & Play'
                  : 'Login & Explore'}
              </button>
            </form>

            {/* Quick Demo Login */}
            <div className="mt-5 pt-4 border-t-2 border-dashed border-slate-200 text-center">
              <button
                type="button"
                onClick={handleDemoQuickStart}
                disabled={loading}
                className="btn-teal w-full text-sm py-3"
              >
                <Sparkles className="w-4 h-4" />
                Instant Demo Login (CaptainSunny)
              </button>
              <p className="text-[11px] font-bold text-slate-400 mt-2">
                Demo credentials: <span className="text-slate-600">demo@cityquest.app</span> /{' '}
                <span className="text-slate-600">play</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
