import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  Users,
  Compass,
  Gem,
  Puzzle,
  BarChart3,
  ArrowLeft,
  Save,
} from 'lucide-react';
import { api } from '../../services/api.js';
import { RARITY_CONFIG } from '../../data/seedData.js';

export default function AdminDashboard({
  admin,
  cities,
  missions,
  puzzles,
  treasures,
  demoPlayers,
  onAddMission,
  onEditMission,
  onDeleteMission,
  onAddPuzzle,
  onAddTreasure,
  onEditTreasure,
  onDeleteTreasure,
  onExit,
  onLogout,
}) {
  const [tab, setTab] = useState('overview'); // overview | missions | puzzles | treasures
  const [analytics, setAnalytics] = useState(null);

  // Mission form state
  const [editingMissionId, setEditingMissionId] = useState(null);
  const [mForm, setMForm] = useState({
    title: '',
    description: '',
    difficulty: 'Easy',
    cityId: cities[0]?.id || 'san-francisco',
    landmark: '',
    puzzleId: puzzles[0]?.id || 'puz-1',
    treasureId: treasures[0]?.id || 'tr-1',
    xpReward: 150,
    coinReward: 120,
    estimatedTime: '5 min',
  });

  // Puzzle form state
  const [pForm, setPForm] = useState({
    title: '',
    type: 'mcq',
    difficulty: 'Easy',
    prompt: '',
    hint: '',
    optionsText: 'North, South, East, West',
    correctIndex: 0,
    answer: '',
    codeAnswer: 'QUEST99',
    xp: 80,
    coins: 60,
  });

  // Treasure form state
  const [editingTreasureId, setEditingTreasureId] = useState(null);
  const [tForm, setTForm] = useState({
    name: '',
    description: '',
    rarity: 'Rare',
    artId: 'gem',
    cityId: cities[0]?.id || 'san-francisco',
    landmark: 'Public Park Fountain',
    lat: 37.7749,
    lng: -122.4194,
    xp: 150,
    coins: 125,
    puzzleId: puzzles[0]?.id || 'puz-1',
  });

  useEffect(() => {
    api.fetchAnalytics({ missions, puzzles, treasures, demoPlayers }).then(setAnalytics);
  }, [missions.length, puzzles.length, treasures.length]);

  const handleMissionSubmit = (e) => {
    e.preventDefault();
    if (!mForm.title.trim()) return;
    const payload = {
      id: editingMissionId || `mis-${Date.now()}`,
      title: mForm.title.trim(),
      description: mForm.description.trim() || 'Exciting new public city adventure!',
      difficulty: mForm.difficulty,
      category: `${mForm.difficulty} Quest`,
      cityId: mForm.cityId,
      landmark: mForm.landmark.trim() || 'Public Square',
      puzzleIds: [mForm.puzzleId],
      treasureId: mForm.treasureId,
      xpReward: Number(mForm.xpReward) || 100,
      coinReward: Number(mForm.coinReward) || 80,
      estimatedTime: mForm.estimatedTime || '5 min',
      featured: true,
    };
    if (editingMissionId) {
      onEditMission(payload);
    } else {
      onAddMission(payload);
    }
    setEditingMissionId(null);
    setMForm({ ...mForm, title: '', description: '', landmark: '' });
  };

  const handlePuzzleSubmit = (e) => {
    e.preventDefault();
    if (!pForm.title.trim() || !pForm.prompt.trim()) return;
    const payload = {
      id: `puz-${Date.now()}`,
      title: pForm.title.trim(),
      type: pForm.type,
      difficulty: pForm.difficulty,
      prompt: pForm.prompt.trim(),
      hint: pForm.hint.trim() || 'Look carefully around the clue!',
      xp: Number(pForm.xp) || 80,
      coins: Number(pForm.coins) || 60,
      ...(pForm.type === 'riddle'
        ? { answer: pForm.answer.trim().toLowerCase(), acceptedAnswers: [pForm.answer.trim().toLowerCase()] }
        : pForm.type === 'qr'
        ? { qrValue: `CITYQUEST-${pForm.codeAnswer}`, codeAnswer: pForm.codeAnswer.trim().toUpperCase(), displayLabel: 'Admin Created QR Drop' }
        : { options: pForm.optionsText.split(',').map((s) => s.trim()).filter(Boolean), correctIndex: Number(pForm.correctIndex) || 0 }),
    };
    onAddPuzzle(payload);
    setPForm({ ...pForm, title: '', prompt: '', hint: '', answer: '' });
  };

  const handleTreasureSubmit = (e) => {
    e.preventDefault();
    if (!tForm.name.trim()) return;
    const payload = {
      id: editingTreasureId || `tr-${Date.now()}`,
      name: tForm.name.trim(),
      description: tForm.description.trim() || 'A newly placed City Quest collectible treasure.',
      rarity: tForm.rarity,
      artId: tForm.artId,
      cityId: tForm.cityId,
      landmark: tForm.landmark.trim() || 'Public Park',
      lat: Number(tForm.lat) || 37.7749,
      lng: Number(tForm.lng) || -122.4194,
      xp: Number(tForm.xp) || 120,
      coins: Number(tForm.coins) || 100,
      puzzleId: tForm.puzzleId,
    };
    if (editingTreasureId) {
      onEditTreasure(payload);
    } else {
      onAddTreasure(payload);
    }
    setEditingTreasureId(null);
    setTForm({ ...tForm, name: '', description: '' });
  };

  return (
    <div className="min-h-screen bg-adventure-pattern pb-12">
      {/* Admin Topbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 border-purple-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-slate-900 leading-none">
                Admin Dashboard
              </h1>
              <p className="text-[11px] font-bold text-purple-600">{admin?.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={onExit} className="btn-blue text-xs py-2 px-3.5 rounded-xl">
              <ArrowLeft className="w-4 h-4" /> Back to Game
            </button>
            <button onClick={onLogout} className="btn-coral text-xs py-2 px-3.5 rounded-xl">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Analytics', icon: BarChart3 },
            { id: 'missions', label: `Missions (${missions.length})`, icon: Compass },
            { id: 'puzzles', label: `Puzzles (${puzzles.length})`, icon: Puzzle },
            { id: 'treasures', label: `Treasures (${treasures.length})`, icon: Gem },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2.5 rounded-2xl font-display font-bold text-sm flex items-center gap-2 transition ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:bg-purple-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* Overview Analytics */}
        {tab === 'overview' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-3xl bg-gradient-to-br from-blue-500 to-sky-400 p-5 text-white shadow-card">
                <Users className="w-7 h-7 mb-2 opacity-90" />
                <div className="font-display text-3xl font-bold">{analytics?.totalPlayers ?? demoPlayers.length + 1}</div>
                <div className="text-xs font-extrabold opacity-90">Total Explorers</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-purple-600 to-fuchsia-500 p-5 text-white shadow-card">
                <Compass className="w-7 h-7 mb-2 opacity-90" />
                <div className="font-display text-3xl font-bold">{missions.length}</div>
                <div className="text-xs font-extrabold opacity-90">Active Missions</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-orange-400 to-amber-400 p-5 text-slate-900 shadow-card">
                <Gem className="w-7 h-7 mb-2 opacity-85" />
                <div className="font-display text-3xl font-bold">{analytics?.totalTreasuresFound ?? 0}</div>
                <div className="text-xs font-extrabold opacity-80">Treasures Found</div>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-teal-400 to-emerald-500 p-5 text-white shadow-card">
                <BarChart3 className="w-7 h-7 mb-2 opacity-90" />
                <div className="font-display text-3xl font-bold">{analytics?.totalCompletions ?? 0}</div>
                <div className="text-xs font-extrabold opacity-90">Mission Completions</div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              {/* Recent completions monitor */}
              <div className="game-card p-5">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                  Mission Completion Monitor
                </h2>
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {(analytics?.recentCompletions || []).map((rec) => (
                    <div key={rec.id} className="bg-sky-50 border border-sky-100 rounded-2xl p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-sm text-slate-900">{rec.missionTitle}</div>
                        <div className="text-xs font-bold text-slate-500">Completed by {rec.username}</div>
                      </div>
                      <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-700 px-2.5 py-0.5 rounded-full">
                        {rec.difficulty}
                      </span>
                    </div>
                  ))}
                  {!(analytics?.recentCompletions || []).length && (
                    <p className="text-sm font-bold text-slate-500">No recent mission logs yet.</p>
                  )}
                </div>
              </div>

              {/* Player stats */}
              <div className="game-card p-5">
                <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
                  Registered Player Stats
                </h2>
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {(analytics?.registeredPlayers || []).map((u) => (
                    <div key={u.id} className="bg-purple-50 border border-purple-100 rounded-2xl p-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-display font-bold text-sm text-slate-900">{u.username}</div>
                        <div className="text-xs font-bold text-slate-500">{u.email}</div>
                      </div>
                      <div className="text-right text-xs font-extrabold">
                        <div className="text-purple-700">{u.xp || 0} XP</div>
                        <div className="text-amber-600">{u.coins || 0}¢ • {(u.collectedTreasures || []).length} gifts</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Missions CRUD */}
        {tab === 'missions' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handleMissionSubmit} className="game-card p-5 space-y-3 self-start">
              <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                {editingMissionId ? 'Edit Mission' : 'Add New Mission'}
              </h2>
              <input
                type="text"
                placeholder="Mission Title"
                value={mForm.title}
                onChange={(e) => setMForm({ ...mForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                required
              />
              <textarea
                placeholder="Short adventure description"
                value={mForm.description}
                onChange={(e) => setMForm({ ...mForm, description: e.target.value })}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mForm.difficulty}
                  onChange={(e) => setMForm({ ...mForm, difficulty: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm bg-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
                <select
                  value={mForm.cityId}
                  onChange={(e) => setMForm({ ...mForm, cityId: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm bg-white"
                >
                  {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <input
                type="text"
                placeholder="Public Landmark Name"
                value={mForm.landmark}
                onChange={(e) => setMForm({ ...mForm, landmark: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">XP Reward</label>
                  <input
                    type="number"
                    value={mForm.xpReward}
                    onChange={(e) => setMForm({ ...mForm, xpReward: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-extrabold uppercase text-slate-400">Coin Reward</label>
                  <input
                    type="number"
                    value={mForm.coinReward}
                    onChange={(e) => setMForm({ ...mForm, coinReward: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mForm.puzzleId}
                  onChange={(e) => setMForm({ ...mForm, puzzleId: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  {puzzles.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
                <select
                  value={mForm.treasureId}
                  onChange={(e) => setMForm({ ...mForm, treasureId: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  {treasures.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <button type="submit" className="btn-blue w-full text-sm py-3">
                <Save className="w-4 h-4" />
                {editingMissionId ? 'Update Mission' : 'Create Mission'}
              </button>
              {editingMissionId && (
                <button
                  type="button"
                  onClick={() => setEditingMissionId(null)}
                  className="w-full text-xs font-extrabold text-slate-500 py-1"
                >
                  Cancel Edit
                </button>
              )}
            </form>

            <div className="lg:col-span-2 space-y-3">
              {missions.map((m) => (
                <div key={m.id} className="game-card p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-slate-900 truncate">{m.title}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        {m.difficulty}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 truncate">{m.description}</p>
                    <p className="text-[11px] font-extrabold text-amber-600 mt-0.5">
                      +{m.xpReward} XP • +{m.coinReward} Coins • {m.landmark}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => {
                        setEditingMissionId(m.id);
                        setMForm({
                          title: m.title,
                          description: m.description,
                          difficulty: m.difficulty,
                          cityId: m.cityId,
                          landmark: m.landmark || '',
                          puzzleId: m.puzzleIds?.[0] || puzzles[0]?.id,
                          treasureId: m.treasureId || treasures[0]?.id,
                          xpReward: m.xpReward,
                          coinReward: m.coinReward,
                          estimatedTime: m.estimatedTime || '5 min',
                        });
                      }}
                      className="w-9 h-9 rounded-xl bg-sky-50 text-blue-600 flex items-center justify-center hover:bg-sky-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteMission(m.id)}
                      className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-rose-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Puzzles Creator */}
        {tab === 'puzzles' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handlePuzzleSubmit} className="game-card p-5 space-y-3 self-start">
              <h2 className="font-display text-lg font-bold text-slate-900">Create Puzzle</h2>
              <input
                type="text"
                placeholder="Puzzle Title"
                value={pForm.title}
                onChange={(e) => setPForm({ ...pForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={pForm.type}
                  onChange={(e) => setPForm({ ...pForm, type: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  <option value="mcq">Multiple Choice</option>
                  <option value="riddle">Riddle</option>
                  <option value="brain_teaser">Brain Teaser</option>
                  <option value="pattern">Pattern Lock</option>
                  <option value="location_clue">Location Clue</option>
                  <option value="qr">QR Challenge</option>
                </select>
                <select
                  value={pForm.difficulty}
                  onChange={(e) => setPForm({ ...pForm, difficulty: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <textarea
                placeholder="Question / Riddle Prompt"
                value={pForm.prompt}
                onChange={(e) => setPForm({ ...pForm, prompt: e.target.value })}
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                required
              />
              <input
                type="text"
                placeholder="Helpful Hint"
                value={pForm.hint}
                onChange={(e) => setPForm({ ...pForm, hint: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
              />
              {pForm.type === 'riddle' ? (
                <input
                  type="text"
                  placeholder="Correct single-word answer"
                  value={pForm.answer}
                  onChange={(e) => setPForm({ ...pForm, answer: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  required
                />
              ) : pForm.type === 'qr' ? (
                <input
                  type="text"
                  placeholder="QR Secret Code (e.g. QUEST99)"
                  value={pForm.codeAnswer}
                  onChange={(e) => setPForm({ ...pForm, codeAnswer: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                />
              ) : (
                <>
                  <input
                    type="text"
                    placeholder="Options (comma separated)"
                    value={pForm.optionsText}
                    onChange={(e) => setPForm({ ...pForm, optionsText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                  <input
                    type="number"
                    min="0"
                    max="3"
                    placeholder="Correct Option Index (0-3)"
                    value={pForm.correctIndex}
                    onChange={(e) => setPForm({ ...pForm, correctIndex: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                  />
                </>
              )}
              <button type="submit" className="btn-purple w-full text-sm py-3">
                <Plus className="w-4 h-4" /> Add Puzzle
              </button>
            </form>

            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-3 self-start">
              {puzzles.map((p) => (
                <div key={p.id} className="game-card p-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-extrabold uppercase bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                      {p.type}
                    </span>
                    <span className="text-[11px] font-extrabold text-amber-600">+{p.xp} XP</span>
                  </div>
                  <div className="font-display font-bold text-sm text-slate-900">{p.title}</div>
                  <p className="text-xs font-semibold text-slate-500 mt-1 line-clamp-2">{p.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Treasures Manager */}
        {tab === 'treasures' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handleTreasureSubmit} className="game-card p-5 space-y-3 self-start">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingTreasureId ? 'Edit Treasure Location' : 'Add Treasure Drop'}
              </h2>
              <input
                type="text"
                placeholder="Treasure Name"
                value={tForm.name}
                onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
                required
              />
              <textarea
                placeholder="Description"
                value={tForm.description}
                onChange={(e) => setTForm({ ...tForm, description: e.target.value })}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-200 font-bold text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tForm.rarity}
                  onChange={(e) => setTForm({ ...tForm, rarity: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  <option value="Common">Common</option>
                  <option value="Rare">Rare</option>
                  <option value="Epic">Epic</option>
                  <option value="Legendary">Legendary</option>
                </select>
                <select
                  value={tForm.artId}
                  onChange={(e) => setTForm({ ...tForm, artId: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs bg-white"
                >
                  {['coin', 'compass', 'key', 'gem', 'crown', 'lantern', 'scroll', 'goblet', 'phoenix'].map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Safe Public Landmark"
                value={tForm.landmark}
                onChange={(e) => setTForm({ ...tForm, landmark: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 font-bold text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Lat"
                  value={tForm.lat}
                  onChange={(e) => setTForm({ ...tForm, lat: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs"
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Lng"
                  value={tForm.lng}
                  onChange={(e) => setTForm({ ...tForm, lng: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="XP"
                  value={tForm.xp}
                  onChange={(e) => setTForm({ ...tForm, xp: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs"
                />
                <input
                  type="number"
                  placeholder="Coins"
                  value={tForm.coins}
                  onChange={(e) => setTForm({ ...tForm, coins: e.target.value })}
                  className="px-3 py-2 rounded-xl border-2 border-slate-200 font-bold text-xs"
                />
              </div>
              <button type="submit" className="btn-orange w-full text-sm py-3">
                <Save className="w-4 h-4" />
                {editingTreasureId ? 'Update Treasure' : 'Place Treasure'}
              </button>
            </form>

            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-3 self-start">
              {treasures.map((t) => {
                const r = RARITY_CONFIG[t.rarity] || RARITY_CONFIG.Common;
                return (
                  <div key={t.id} className={`game-card p-4 border-2 ${r.border} flex items-center justify-between gap-2`}>
                    <div className="min-w-0">
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${r.badge}`}>{t.rarity}</span>
                      <div className="font-display font-bold text-sm text-slate-900 mt-1 truncate">{t.name}</div>
                      <div className="text-[11px] font-bold text-slate-500 truncate">{t.landmark}</div>
                      <div className="text-[11px] font-extrabold text-amber-600">+{t.xp} XP • +{t.coins}¢</div>
                    </div>
                    <div className="flex gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditingTreasureId(t.id);
                          setTForm({
                            name: t.name,
                            description: t.description,
                            rarity: t.rarity,
                            artId: t.artId,
                            cityId: t.cityId,
                            landmark: t.landmark,
                            lat: t.lat,
                            lng: t.lng,
                            xp: t.xp,
                            coins: t.coins,
                            puzzleId: t.puzzleId || puzzles[0]?.id,
                          });
                        }}
                        className="w-8 h-8 rounded-xl bg-sky-50 text-blue-600 flex items-center justify-center"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteTreasure(t.id)}
                        className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
