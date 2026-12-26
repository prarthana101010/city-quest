export const AVATARS = [
  { id: 'explorer', name: 'Sunny Scout', bg: 'from-amber-300 to-orange-400', ring: 'border-orange-500', emoji: '🧭' },
  { id: 'fox', name: 'Trail Fox', bg: 'from-orange-400 to-rose-500', ring: 'border-rose-500', emoji: '🦊' },
  { id: 'cat', name: 'City Whiskers', bg: 'from-purple-400 to-fuchsia-500', ring: 'border-purple-500', emoji: '🐱' },
  { id: 'panda', name: 'Bamboo Ace', bg: 'from-teal-300 to-emerald-500', ring: 'border-teal-500', emoji: '🐼' },
  { id: 'owl', name: 'Night Cipher', bg: 'from-indigo-400 to-blue-600', ring: 'border-indigo-500', emoji: '🦉' },
  { id: 'dolphin', name: 'Bay Splash', bg: 'from-sky-300 to-blue-500', ring: 'border-sky-500', emoji: '🐬' },
  { id: 'rocket', name: 'Sky Dash', bg: 'from-pink-400 to-orange-400', ring: 'border-pink-500', emoji: '🚀' },
  { id: 'astro', name: 'Star Ranger', bg: 'from-violet-500 to-cyan-400', ring: 'border-violet-500', emoji: '🧑‍🚀' },
];

const EXTRA_AVATARS = [
  { id: 'frog', name: 'Minty Hopper', bg: 'from-emerald-300 to-teal-500', ring: 'border-emerald-500', emoji: '🐸' },
];

export const getAvatarById = (id) =>
  AVATARS.find((a) => a.id === id) || EXTRA_AVATARS.find((a) => a.id === id) || AVATARS[0];
