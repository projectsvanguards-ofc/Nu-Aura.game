// Facções de Memes — sistema de clãs
export const FACTIONS = [
  { id: "sigma",  name: "Sigma Chads",      emoji: "🗿", color: "from-slate-500 to-slate-400", desc: "Solitários lendários", bonus: "+10% em jogos de reflexo", bonusType: "reflex" },
  { id: "doge",   name: "Doge Army",         emoji: "🐕", color: "from-amber-500 to-yellow-400", desc: "Much wow, very aura",  bonus: "+5% em TODA Aura",        bonusType: "global" },
  { id: "stonks", name: "Equipe Stonks",    emoji: "📈", color: "from-green-500 to-emerald-400", desc: "Economia que sobe",     bonus: "+10% de XP no Battle Pass", bonusType: "bp" },
  { id: "pepe",   name: "Frogs do Caos",    emoji: "🐸", color: "from-lime-500 to-green-400",   desc: "Sentindo-me bem",       bonus: "+15% em combos",          bonusType: "combo" },
];

const KEY = () => `${PREFIX}nuaura_faction`;
let PREFIX = "";
export const initFactions = (userId) => { PREFIX = userId ? `${userId}_` : ""; };

export const getFaction = () => localStorage.getItem(KEY()) || null;
export const joinFaction = (id) => localStorage.setItem(KEY(), id);
export const leaveFaction = () => localStorage.removeItem(KEY());
export const getFactionInfo = (id) => FACTIONS.find((f) => f.id === id) || null;

// Reflex games ids
const REFLEX_GAMES = ["reaction", "reflexo-perfeito", "click-speed", "flappy-sigma", "simon-says"];

export function getFactionMultiplier(gameId, combo) {
  const f = getFactionInfo(getFaction());
  if (!f) return 1;
  if (f.bonusType === "global") return 1.05;
  if (f.bonusType === "reflex") return REFLEX_GAMES.includes(gameId) ? 1.10 : 1;
  if (f.bonusType === "combo") return combo >= 2 ? 1.15 : 1;
  if (f.bonusType === "bp") return 1; // handled in BP xp separately
  return 1;
}

export function getFactionBpMultiplier() {
  const f = getFactionInfo(getFaction());
  return f && f.bonusType === "bp" ? 1.10 : 1;
}