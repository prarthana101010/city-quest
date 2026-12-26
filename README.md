# CITY QUEST – Explore. Discover. Conquer.

> **Your City. Your Adventure.**  
> A vibrant, mobile-first real-world & virtual treasure hunt game built with **React, Vite, Tailwind CSS, Leaflet (OpenStreetMap), Node.js, Express, and Capacitor (Android)**.

---

## Features Included

1. **Animated Splash Screen** — City Quest logo, overflowing treasure chest illustration, floating coins & stars, tagline, **Get Started** & **Login** buttons.
2. **Demo Authentication & Profile Creation** — Sign up, login, logout, username selection, 8 colorful avatars, starter bonus coins, persistent local storage & Express JSON DB sync.
3. **Colourful Player Dashboard** — Greeting, level & XP progress bar, coins, treasures collected, missions completed, Daily Challenge, Featured Missions, Recent Achievements, and prominent **START EXPLORING** button.
4. **Interactive OpenStreetMap (Leaflet)** — Custom treasure, mission, and mystery markers across 4 world cities (San Francisco, London, Tokyo, New York), optional GPS Locate Me button, Virtual Mode toggle (no GPS required), and safe public locations only.
5. **Treasure Collection System** — 14 unique illustrated treasures across **Common, Rare, Epic, and Legendary** rarities with celebratory reveal animations, confetti bursts, XP/coin rewards, and duplicate collection protection.
6. **7 Playable Puzzle Types** — Riddles, Brain Teasers, Multiple-Choice Questions, Pattern Recognition, Image Identification, Location-Based Clues, and interactive QR-Code Challenges (with visual QR matrix & demo camera scan simulator), plus free hints and progress indicators.
7. **Mission System** — **Easy**, **Medium**, and **Hard** multi-step quests with rewards, progress status, and completion tracking.
8. **Mystery City Mode** — Pick any city to generate random safe exploration missions with hidden clues, bonus rewards, and city exploration progress.
9. **Live Leaderboard** — Daily, Weekly, Global, and Friends tabs with top-3 podium, avatars, XP, and live player ranking.
10. **Collectible Achievements** — 8 badges including *First Treasure Hunter*, *Puzzle Master*, *City Explorer*, *Mission Champion*, *10 Treasures Collected*, and *Legendary Hunter*.
11. **Player Profile** — Editable username & avatar, full stats, treasure vault preview, safety & privacy controls.
12. **Protected Admin Dashboard** — Add/Edit/Delete missions, create puzzles, manage treasure drops & map coordinates, configure rewards, view player stats, and monitor mission completions.
13. **Android Capacitor Ready** — Pre-configured `capacitor.config.json`, Android manifest templates, and step-by-step APK build guide (`ANDROID_BUILD.md`).

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Both Frontend + Express Backend Together
```bash
npm run dev:all
```
- **Frontend (Vite):** http://localhost:5173
- **Backend API (Express):** http://localhost:3001
- **Health Check:** http://localhost:3001/api/health

You can also run them separately:
```bash
npm run server   # Express API + JSON DB
npm run dev      # React + Vite frontend
```

### 3. Production Build
```bash
npm run build
npm run preview
```

### 4. Reset Demo Database
```bash
npm run seed
```

---

## Demo Accounts

| Role | Login | Password |
| :--- | :--- | :--- |
| **Player** | `demo@cityquest.app` (or `CaptainSunny`) | `play` |
| **Admin** | `admin` (or `admin@cityquest.app`) | `questadmin2026` |

*(Or click **Get Started** to create your own custom explorer profile with 100 free starter coins!)*

---

## Project Structure

```text
city-quest/
├── server/
│   ├── index.js              # Express REST API server (port 3001)
│   ├── seed.js               # JSON DB seeder (creates server/data/db.json)
│   └── data/db.json          # Auto-created persistent JSON database
├── src/
│   ├── components/
│   │   ├── splash/           # Opening Splash Screen
│   │   ├── auth/             # Sign Up & Login
│   │   ├── dashboard/        # Player Gaming Dashboard
│   │   ├── map/              # Leaflet OpenStreetMap
│   │   ├── missions/         # Easy / Medium / Hard Missions
│   │   ├── mystery/          # Mystery City Mode
│   │   ├── puzzles/          # 7 Playable Puzzle Types + QR Simulator
│   │   ├── treasures/        # Treasure Vault & Unlock Reveal Modal
│   │   ├── leaderboard/      # Daily / Weekly / Global / Friends
│   │   ├── achievements/     # Collectible Badges
│   │   ├── profile/          # Profile Editor & Safety Controls
│   │   ├── admin/            # Protected Admin Login & Dashboard
│   │   ├── layout/           # TopBar, BottomNav, SideNav
│   │   └── common/           # Custom SVG Artwork, Confetti, Modals, Toasts
│   ├── data/                 # Cities, treasures, puzzles, missions, avatars, achievements
│   ├── services/             # Smart API client + persistent localStorage engine
│   └── utils/                # Sound chimes + QR matrix generator
├── public/images/app-icon.svg
├── android-templates/        # AndroidManifest.xml & strings.xml for Capacitor
├── capacitor.config.json
├── ANDROID_BUILD.md          # Complete APK build instructions
└── README.md
```

---

## Safety & Privacy

- GPS permission is **only requested when the user taps "Locate Me"**.
- Live player locations are **never shared** with other players.
- All predefined spots are **publicly accessible parks, plazas, fountains, and waterfronts**.
- Every challenge supports **100% Virtual Demo Mode** with no GPS needed.
