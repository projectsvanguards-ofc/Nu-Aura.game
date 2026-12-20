export const XP_LEVELS = [
  { level: 1, xpRequired: 0,      title: "Novato",        emoji: "🌱", color: "from-slate-500 to-slate-400" },
  { level: 2, xpRequired: 500,    title: "Aprendiz",      emoji: "⚡", color: "from-blue-600 to-cyan-500" },
  { level: 3, xpRequired: 1500,   title: "Guerreiro",     emoji: "⚔️", color: "from-green-600 to-emerald-500" },
  { level: 4, xpRequired: 3500,   title: "Veterano",      emoji: "🛡️", color: "from-teal-600 to-cyan-400" },
  { level: 5, xpRequired: 7000,   title: "Mestre",        emoji: "🔮", color: "from-violet-600 to-purple-500" },
  { level: 6, xpRequired: 12000,  title: "Grão-Mestre",   emoji: "👑", color: "from-yellow-500 to-amber-400" },
  { level: 7, xpRequired: 20000,  title: "Lendário",      emoji: "🌟", color: "from-orange-500 to-red-500" },
  { level: 8, xpRequired: 35000,  title: "Mítico",        emoji: "🔱", color: "from-pink-600 to-rose-500" },
  { level: 9, xpRequired: 60000,  title: "Transcendido",  emoji: "🌌", color: "from-indigo-500 to-violet-400" },
  { level: 10, xpRequired: 100000, title: "Deus da Aura", emoji: "✨", color: "from-yellow-400 to-white" },
];

export function getLevelInfo(xp) {
  let current = XP_LEVELS[0];
  let next = XP_LEVELS[1];
  for (let i = 0; i < XP_LEVELS.length; i++) {
    if (xp >= XP_LEVELS[i].xpRequired) {
      current = XP_LEVELS[i];
      next = XP_LEVELS[i + 1] || null;
    }
  }
  const prevXp = current.xpRequired;
  const nextXp = next ? next.xpRequired : current.xpRequired;
  const progress = next ? ((xp - prevXp) / (nextXp - prevXp)) * 100 : 100;
  return { current, next, progress: Math.min(progress, 100), xp };
}

let XP_PREFIX = "";
export const initXpStore = (userId) => { XP_PREFIX = userId ? `${userId}_` : ""; };

const TOTAL_XP_KEY = () => `${XP_PREFIX}nuaura_total_xp`;
export const getTotalXp = () => parseInt(localStorage.getItem(TOTAL_XP_KEY()) || "0", 10);
export const addTotalXp = (amount) => localStorage.setItem(TOTAL_XP_KEY(), String(getTotalXp() + amount));