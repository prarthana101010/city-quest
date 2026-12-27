import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, ShieldCheck, Sparkles, Compass, CheckCircle2, Navigation, Plus, Minus, Crosshair, Maximize2, Minimize2 } from 'lucide-react';
import { RARITY_CONFIG } from '../../data/seedData.js';
import { enterFullscreen, exitFullscreen } from '../../utils/fullscreen.js';

const createPinHtml = (kind, color, label, done = false) => {
  const emoji = kind === 'treasure' ? (done ? '✅' : '🎁') : kind === 'mystery' ? '❓' : '🧭';
  return `
    <div style="position:relative;width:44px;height:52px;display:flex;align-items:flex-start;justify-content:center;filter:drop-shadow(0 6px 10px rgba(15,23,42,0.28));cursor:pointer;">
      <div style="width:40px;height:40px;border-radius:16px 16px 16px 4px;transform:rotate(-45deg);background:${done ? '#10B981' : color};border:3px solid #FFFFFF;display:flex;align-items:center;justify-content:center;">
        <span style="transform:rotate(45deg);font-size:18px;line-height:1;">${emoji}</span>
      </div>
      <span style="position:absolute;bottom:0;background:#1E293B;color:#FFF;font-size:9px;font-weight:800;padding:1px 6px;border-radius:999px;white-space:nowrap;border:1.5px solid #FFF;">
        ${label}
      </span>
    </div>
  `;
};

const createPlayerPinHtml = () => `
  <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
    <span style="position:absolute;width:28px;height:28px;border-radius:999px;background:rgba(37,99,235,0.28);animation:pulseRing 1.8s ease-out infinite;"></span>
    <span style="width:16px;height:16px;border-radius:999px;background:#2563EB;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></span>
  </div>
`;

export default function CityMap({
  cities,
  selectedCityId,
  onSelectCity,
  treasures,
  missions,
  player,
  onOpenTreasureChallenge,
  onStartMission,
  onNavigate,
}) {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const playerMarkerRef = useRef(null);
  const prevCityIdRef = useRef(null);
  const isMapFullscreenRef = useRef(false);

  const [filter, setFilter] = useState('all'); // all | treasure | mission | mystery
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | locating | active | denied
  const [demoMode, setDemoMode] = useState(true);
  const [selectedSpot, setSelectedSpot] = useState(null);
  const [currentZoom, setCurrentZoom] = useState(null);
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);

  const city = cities.find((c) => c.id === selectedCityId) || cities[0];
  const collectedSet = new Set(player?.collectedTreasures || []);
  const completedMissionsSet = new Set(player?.completedMissions || []);

  const cityTreasures = treasures.filter((t) => t.cityId === city.id);
  const cityMissions = missions.filter((m) => m.cityId === city.id);
  const mysterySpots = (city.safeSpots || []).slice(0, 2);

  // Initialize Leaflet map once with full zoom/pinch/wheel support
  useEffect(() => {
    if (!mapElRef.current || mapInstanceRef.current) return;
    const map = L.map(mapElRef.current, {
      center: city.center,
      zoom: city.zoom,
      minZoom: 2,
      maxZoom: 19,
      zoomControl: false,
      scrollWheelZoom: true,
      touchZoom: true,
      doubleClickZoom: true,
      boxZoom: true,
      dragging: true,
      keyboard: true,
      zoomSnap: 0.5,
      zoomDelta: 1,
      wheelDebounceTime: 40,
      wheelPxPerZoomLevel: 60,
      bounceAtZoomLimits: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      maxNativeZoom: 19,
      keepBuffer: 4,
      updateWhenZooming: true,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    prevCityIdRef.current = city.id;
    setCurrentZoom(Math.round(map.getZoom() * 10) / 10);

    const onZoomEnd = () => {
      setCurrentZoom(Math.round(map.getZoom() * 10) / 10);
    };
    map.on('zoomend', onZoomEnd);

    // Ensure accurate size & zoom math after animations/layout settle
    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 450);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && mapElRef.current) {
      ro = new ResizeObserver(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize({ animate: false });
        }
      });
      ro.observe(mapElRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      if (ro) ro.disconnect();
      map.off('zoomend', onZoomEnd);
      map.remove();
      mapInstanceRef.current = null;
      playerMarkerRef.current = null;
    };
  }, []);

  // Recalculate Leaflet size when toggling fullscreen map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const t1 = setTimeout(() => map.invalidateSize({ animate: false }), 60);
    const t2 = setTimeout(() => map.invalidateSize({ animate: false }), 250);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isMapFullscreen]);

  // Restore fullscreen on unmount only if leaving while map is expanded
  useEffect(() => {
    isMapFullscreenRef.current = isMapFullscreen;
  }, [isMapFullscreen]);

  useEffect(() => {
    return () => {
      if (isMapFullscreenRef.current) {
        exitFullscreen();
      }
    };
  }, []);

  // Fly to selected city only when city actually changes
  useEffect(() => {
    if (!mapInstanceRef.current || !city) return;
    if (prevCityIdRef.current !== city.id) {
      prevCityIdRef.current = city.id;
      mapInstanceRef.current.flyTo(city.center, city.zoom, { duration: 0.9 });
      setSelectedSpot(null);
    }
  }, [city.id]);

  const handleZoomIn = (e) => {
    e.stopPropagation();
    const map = mapInstanceRef.current;
    if (!map) return;
    map.invalidateSize({ animate: false });
    map.setZoom(Math.min(19, map.getZoom() + 1), { animate: true });
  };

  const handleZoomOut = (e) => {
    e.stopPropagation();
    const map = mapInstanceRef.current;
    if (!map) return;
    map.invalidateSize({ animate: false });
    map.setZoom(Math.max(2, map.getZoom() - 1), { animate: true });
  };

  const handleResetView = (e) => {
    e.stopPropagation();
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo(city.center, city.zoom, { duration: 0.7 });
  };

  const handleToggleMapFullscreen = (e) => {
    e.stopPropagation();
    setIsMapFullscreen((prev) => {
      const next = !prev;
      if (next) {
        enterFullscreen();
      } else {
        exitFullscreen();
      }
      return next;
    });
  };

  // Render markers cleanly
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (filter === 'all' || filter === 'treasure') {
      cityTreasures.forEach((tr) => {
        const done = collectedSet.has(tr.id);
        const rarity = RARITY_CONFIG[tr.rarity] || RARITY_CONFIG.Common;
        const marker = L.marker([tr.lat, tr.lng], {
          icon: L.divIcon({
            className: 'quest-marker-wrap',
            html: createPinHtml('treasure', rarity.color, tr.rarity, done),
            iconSize: [44, 52],
            iconAnchor: [22, 46],
          }),
        });
        marker.on('click', () => {
          setSelectedSpot({ kind: 'treasure', data: tr, done });
        });
        marker.addTo(group);
      });
    }

    if (filter === 'all' || filter === 'mission') {
      cityMissions.forEach((m, idx) => {
        const linkedTreasure = treasures.find((t) => t.id === m.treasureId);
        const spot = city.safeSpots?.[idx % city.safeSpots.length];
        const lat = (linkedTreasure?.lat ?? spot?.lat ?? city.center[0]) + 0.0028;
        const lng = (linkedTreasure?.lng ?? spot?.lng ?? city.center[1]) + 0.0032;
        const done = completedMissionsSet.has(m.id);
        const marker = L.marker([lat, lng], {
          icon: L.divIcon({
            className: 'quest-marker-wrap',
            html: createPinHtml('mission', '#2563EB', m.difficulty, done),
            iconSize: [44, 52],
            iconAnchor: [22, 46],
          }),
        });
        marker.on('click', () => {
          setSelectedSpot({ kind: 'mission', data: m, done });
        });
        marker.addTo(group);
      });
    }

    if (filter === 'all' || filter === 'mystery') {
      mysterySpots.forEach((spot, i) => {
        const marker = L.marker([spot.lat - 0.0022, spot.lng - 0.0022], {
          icon: L.divIcon({
            className: 'quest-marker-wrap',
            html: createPinHtml('mystery', '#7C3AED', `Mystery ${i + 1}`, false),
            iconSize: [44, 52],
            iconAnchor: [22, 46],
          }),
        });
        marker.on('click', () => {
          setSelectedSpot({ kind: 'mystery', data: spot, done: false });
        });
        marker.addTo(group);
      });
    }
  }, [city.id, filter, treasures, missions, player?.collectedTreasures, player?.completedMissions]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsStatus('active');
        setDemoMode(false);
        if (mapInstanceRef.current) {
          if (playerMarkerRef.current) {
            playerMarkerRef.current.setLatLng([latitude, longitude]);
          } else {
            playerMarkerRef.current = L.marker([latitude, longitude], {
              icon: L.divIcon({
                className: 'quest-marker-wrap',
                html: createPlayerPinHtml(),
                iconSize: [28, 28],
                iconAnchor: [14, 14],
              }),
            }).addTo(mapInstanceRef.current);
          }
          mapInstanceRef.current.flyTo([latitude, longitude], 14, { duration: 1 });
        }
      },
      () => {
        setGpsStatus('denied');
        setDemoMode(true);
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  return (
    <div className="space-y-4">
      {/* Header & City Selector */}
      <div className="game-card p-4 bg-gradient-to-r from-sky-50 via-white to-teal-50 border-sky-200 animate-slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-6 h-6 text-coral" style={{ color: '#FF6B6B' }} />
              Interactive City Map
            </h1>
            <p className="text-xs font-bold text-slate-500">
              {city.name}, {city.country} — {city.tagline}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleLocateMe}
              className="btn-blue text-xs py-2.5 px-3.5 rounded-xl"
            >
              <LocateFixed className="w-4 h-4" />
              {gpsStatus === 'locating' ? 'Locating...' : gpsStatus === 'active' ? 'GPS Live' : 'Locate Me'}
            </button>
            <button
              onClick={() => setDemoMode((v) => !v)}
              className={`text-xs font-extrabold px-3.5 py-2.5 rounded-xl border-2 transition ${
                demoMode
                  ? 'bg-teal-500 text-white border-teal-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {demoMode ? 'Virtual Mode ON' : 'GPS Mode'}
            </button>
          </div>
        </div>

        {/* City Pills */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pt-3">
          {cities.map((c) => {
            const active = c.id === city.id;
            return (
              <button
                key={c.id}
                onClick={() => onSelectCity(c.id)}
                className={`px-4 py-2 rounded-full font-display font-bold text-xs whitespace-nowrap transition ${
                  active
                    ? `bg-gradient-to-r ${c.gradient} text-white shadow-md`
                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-sky-300'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {/* Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-sky-100 mt-3">
          {[
            { id: 'all', label: 'All Markers' },
            { id: 'treasure', label: '🎁 Treasures' },
            { id: 'mission', label: '🧭 Missions' },
            { id: 'mystery', label: '❓ Mystery' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`text-xs font-extrabold px-3 py-1.5 rounded-full transition ${
                filter === f.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Safe Public Spots Only
          </span>
        </div>
      </div>

      {gpsStatus === 'denied' && (
        <div className="bg-amber-50 border-2 border-amber-300 text-amber-800 rounded-2xl px-4 py-2.5 text-xs font-bold">
          GPS permission unavailable — Virtual Demo Mode is active so you can tap any marker and play instantly!
        </div>
      )}

      {/* Map Container */}
      <div
        className={
          isMapFullscreen
            ? 'fixed inset-0 z-[900] w-screen h-[100dvh] bg-sky-100'
            : 'relative game-card p-2 border-sky-200'
        }
      >
        <div
          ref={mapElRef}
          style={{ touchAction: 'none' }}
          className={
            isMapFullscreen
              ? 'w-full h-full map-fullscreen bg-sky-100'
              : 'w-full h-[460px] sm:h-[540px] rounded-2xl overflow-hidden bg-sky-100'
          }
        />

        {/* Custom Large Touch-Friendly Zoom & Map Controls (never hidden by drawer) */}
        <div
          className={`absolute right-4 ${isMapFullscreen ? 'top-4 pt-safe' : 'top-4'} z-[450] flex flex-col items-center gap-2`}
        >
          <button
            type="button"
            onClick={handleToggleMapFullscreen}
            aria-label={isMapFullscreen ? 'Exit fullscreen map' : 'Fullscreen map'}
            title={isMapFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
            className="w-11 h-11 rounded-2xl bg-white/95 hover:bg-white active:scale-95 border-2 border-sky-200 shadow-lg flex items-center justify-center text-slate-800 transition"
          >
            {isMapFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>

          <div className="flex flex-col bg-white/95 border-2 border-sky-200 rounded-2xl shadow-lg overflow-hidden">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              title="Zoom In"
              className="w-11 h-11 hover:bg-sky-50 active:bg-sky-100 flex items-center justify-center text-slate-900 border-b border-sky-100 transition"
            >
              <Plus className="w-5 h-5 stroke-[2.75]" />
            </button>
            <div className="py-1 text-center text-[10px] font-extrabold text-blue-700 bg-sky-50/70 select-none">
              Z{currentZoom ?? city.zoom}
            </div>
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              title="Zoom Out"
              className="w-11 h-11 hover:bg-sky-50 active:bg-sky-100 flex items-center justify-center text-slate-900 border-t border-sky-100 transition"
            >
              <Minus className="w-5 h-5 stroke-[2.75]" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetView}
            aria-label="Center on city"
            title="Center on city"
            className="w-11 h-11 rounded-2xl bg-white/95 hover:bg-white active:scale-95 border-2 border-sky-200 shadow-lg flex items-center justify-center text-blue-600 transition"
          >
            <Crosshair className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Marker Drawer Card */}
        {selectedSpot && (
          <div className={`absolute left-4 right-4 ${isMapFullscreen ? 'bottom-5 pb-safe' : 'bottom-4'} sm:right-auto sm:w-80 z-[500] bg-white rounded-3xl p-4 shadow-2xl border-2 border-yellow-300 animate-bounce-pop`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
                  {selectedSpot.kind === 'treasure'
                    ? `${selectedSpot.data.rarity} Treasure`
                    : selectedSpot.kind === 'mission'
                    ? `${selectedSpot.data.difficulty} Mission`
                    : 'Mystery Public Spot'}
                </span>
                <h3 className="font-display font-bold text-lg text-slate-900 mt-1">
                  {selectedSpot.data.name || selectedSpot.data.title}
                </h3>
                <p className="text-xs font-bold text-slate-500">
                  {selectedSpot.data.landmark || selectedSpot.data.type}
                </p>
              </div>
              <button
                onClick={() => setSelectedSpot(null)}
                className="text-xs font-extrabold text-slate-400 hover:text-slate-700 px-2 py-1"
              >
                ✕
              </button>
            </div>

            <p className="text-xs font-semibold text-slate-600 mt-2">
              {selectedSpot.kind === 'mystery'
                ? 'Launch Mystery City Mode to generate a random safe exploration hunt around this landmark!'
                : selectedSpot.data.description}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
              {selectedSpot.kind === 'treasure' && (
                <>
                  <span className="text-xs font-extrabold text-amber-600">
                    +{selectedSpot.data.xp} XP • +{selectedSpot.data.coins}¢
                  </span>
                  <button
                    onClick={() => {
                      onOpenTreasureChallenge(selectedSpot.data);
                      setSelectedSpot(null);
                    }}
                    className={`${selectedSpot.done ? 'btn-teal' : 'btn-orange'} text-xs px-4 py-2 rounded-xl`}
                  >
                    {selectedSpot.done ? 'Collected ✓' : 'Unlock Chest'}
                  </button>
                </>
              )}
              {selectedSpot.kind === 'mission' && (
                <>
                  <span className="text-xs font-extrabold text-blue-600">
                    +{selectedSpot.data.xpReward} XP • +{selectedSpot.data.coinReward}¢
                  </span>
                  <button
                    onClick={() => {
                      onStartMission(selectedSpot.data);
                      setSelectedSpot(null);
                    }}
                    className="btn-blue text-xs px-4 py-2 rounded-xl"
                  >
                    {selectedSpot.done ? 'Replay Quest' : 'Start Mission'}
                  </button>
                </>
              )}
              {selectedSpot.kind === 'mystery' && (
                <button
                  onClick={() => onNavigate('mystery')}
                  className="btn-purple w-full text-xs px-4 py-2 rounded-xl"
                >
                  <Sparkles className="w-4 h-4" /> Open Mystery City Mode
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Nearby Exploration Challenges List */}
      <div className="game-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <Navigation className="w-5 h-5 text-teal-500" />
            Nearby in {city.name}
          </h2>
          <span className="text-xs font-extrabold text-slate-400">
            {demoMode ? 'Virtual Demo Active' : 'GPS Verified'}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {cityTreasures.map((tr) => {
            const done = collectedSet.has(tr.id);
            const rarity = RARITY_CONFIG[tr.rarity];
            return (
              <div
                key={tr.id}
                className={`rounded-2xl border-2 p-3.5 flex items-center justify-between gap-2 ${rarity.bg} ${rarity.border}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${rarity.badge}`}>
                      {tr.rarity}
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <div className="font-display font-bold text-sm text-slate-900 truncate mt-1">{tr.name}</div>
                  <div className="text-[11px] font-bold text-slate-500 truncate">{tr.landmark}</div>
                </div>
                <button
                  onClick={() => onOpenTreasureChallenge(tr)}
                  className={`${done ? 'btn-teal' : 'btn-orange'} text-xs px-3 py-2 rounded-xl flex-shrink-0`}
                >
                  {done ? 'View' : 'Hunt'}
                </button>
              </div>
            );
          })}
          {cityTreasures.length === 0 && (
            <div className="col-span-full text-center py-6 text-sm font-bold text-slate-500">
              <Compass className="w-8 h-8 mx-auto text-sky-400 mb-1" />
              No direct chests pinned here yet — try Mystery City Mode for instant hunts!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
