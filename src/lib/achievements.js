import { getMaxCombo, getDuelWins } from "./trophies";
import { getOwnedCards } from "./memeCards";
import { getTotalAuraEarned } from "./duelHistory";
import { getTotalXp } from "./xpSystem";

// ---- Helpers ----
function fmt(n) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1).replace(".0", "")}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")}k`;
  return String(n);
}

// ---- Manual achievements (original 14) ----
const MANUAL = [
  { id: "first_game", emoji: "🎮", title: "Primeiro Passo", desc: "Jogue seu primeiro minigame", reward: 100, check: (t) => t.firstGame },
  { id: "meme_master", emoji: "🧠", title: "Mestre dos Memes", desc: "Complete o Meme Quiz com pontuação máxima", reward: 300, check: (t) => t.memeMaxScore },
  { id: "speed_demon", emoji: "⚡", title: "Demônio da Velocidade", desc: "Faça 200+ cliques no Speed Click", reward: 400, check: (t) => t.clickCount >= 200 },
  { id: "math_genius", emoji: "🔢", title: "Gênio da Matemática", desc: "Acerte 15+ no Matemática Relâmpago", reward: 350, check: (t) => t.mathScore >= 15 },
  { id: "memory_pro", emoji: "🎨", title: "Memória Fotográfica", desc: "Complete o Memória de Emojis", reward: 300, check: (t) => t.memoryComplete },
  { id: "simon_perfect", emoji: "👑", title: "Sigma Supremo", desc: "Complete todos os rounds da Sequência Sigma", reward: 500, check: (t) => t.simonPerfect },
  { id: "typing_beast", emoji: "⌨️", title: "Digitador Lendário", desc: "Digite 14+ palavras na Digitação Relâmpago", reward: 400, check: (t) => t.typingWords >= 14 },
  { id: "first_duel_win", emoji: "⚔️", title: "Primeira Vitória", desc: "Vença seu primeiro Duelo de Aura", reward: 500, check: (t) => t.duelWin },
  { id: "reaction_god", emoji: "🟢", title: "Reflexo Sobrehumano", desc: "Alcance média abaixo de 200ms no Tempo de Reação", reward: 600, check: (t) => t.reactionAvg && t.reactionAvg < 200 },
  { id: "aura_1k", emoji: "✨", title: "Mil de Aura", desc: "Acumule 1.000 Aura", reward: 200, check: (t) => t.totalAura >= 1000 },
  { id: "aura_10k", emoji: "💎", title: "Dez Mil de Aura", desc: "Acumule 10.000 Aura", reward: 500, check: (t) => t.totalAura >= 10000 },
  { id: "level_5", emoji: "🔮", title: "Veterano", desc: "Alcance o Nível 5 no Passe de Aura", reward: 600, check: (t) => t.xpLevel >= 5 },
  { id: "slots_jackpot", emoji: "🎰", title: "Jackpot!", desc: "Acerte o jackpot nos Emoji Slots", reward: 400, check: (t) => t.slotsJackpot },
  { id: "bp_done", emoji: "🌌", title: "Transcendido", desc: "Complete o Passe de Aura (nível 10)", reward: 1000, check: (t) => t.bpComplete },
];

// ---- Generated achievements (1000) ----
const generated = [];

// 250 — Aura balance milestones (1k–250k, step 1k)
for (let i = 1; i <= 250; i++) {
  const amt = i * 1000;
  const emoji = amt >= 100000 ? "🌌" : amt >= 50000 ? "💎" : amt >= 10000 ? "💠" : "✨";
  generated.push({
    id: `g_aura_${amt}`, emoji, title: `${fmt(amt)} de Aura`, desc: `Acumule ${fmt(amt)} Aura no saldo`,
    reward: Math.max(50, Math.round(amt / 20)), check: (t) => t.totalAura >= amt,
  });
}

// 250 — Total XP milestones (1k–250k, step 1k)
for (let i = 1; i <= 250; i++) {
  const amt = i * 1000;
  const emoji = amt >= 100000 ? "👑" : amt >= 50000 ? "🔱" : amt >= 10000 ? "🔮" : "⭐";
  generated.push({
    id: `g_xp_${amt}`, emoji, title: `${fmt(amt)} XP`, desc: `Acumule ${fmt(amt)} XP no total`,
    reward: Math.max(50, Math.round(amt / 25)), check: (t) => t.totalXp >= amt,
  });
}

// 200 — Combo milestones (5–204)
for (let c = 5; c <= 204; c++) {
  const emoji = c >= 100 ? "🌟" : c >= 50 ? "🔥" : c >= 20 ? "⚡" : "🔥";
  generated.push({
    id: `g_combo_${c}`, emoji, title: `Combo x${c}`, desc: `Alcance um combo de ${c} vitórias seguidas`,
    reward: c * 30, check: (t) => t.maxCombo >= c,
  });
}

// 100 — Games played milestones (5–500, step 5)
for (let g = 5; g <= 500; g += 5) {
  const emoji = g >= 300 ? "🏆" : g >= 100 ? "🎮" : "🕹️";
  generated.push({
    id: `g_games_${g}`, emoji, title: `${g} Partidas`, desc: `Jogue ${g} minigames`,
    reward: g * 10, check: (t) => t.gamesPlayed >= g,
  });
}

// 100 — Duel wins milestones (2–200, step 2)
for (let w = 2; w <= 200; w += 2) {
  const emoji = w >= 100 ? "👑" : w >= 50 ? "🛡️" : w >= 20 ? "⚔️" : "🥇";
  generated.push({
    id: `g_duelwins_${w}`, emoji, title: `${w} Vitórias em Duelo`, desc: `Vença ${w} duelos`,
    reward: w * 25, check: (t) => t.duelWins >= w,
  });
}

// 30 — Cards owned milestones (1–30)
for (let c = 1; c <= 30; c++) {
  const emoji = c >= 25 ? "📚" : c >= 15 ? "🎴" : c >= 5 ? "🃏" : "🏷️";
  generated.push({
    id: `g_cards_${c}`, emoji, title: `${c} Cartas`, desc: `Colecione ${c} cartas de memes`,
    reward: c * 40, check: (t) => t.cardsOwned >= c,
  });
}

// 70 — Total aura earned milestones (5k–350k, step 5k)
for (let i = 1; i <= 70; i++) {
  const amt = i * 5000;
  const emoji = amt >= 200000 ? "🏦" : amt >= 100000 ? "💰" : amt >= 50000 ? "💎" : "💵";
  generated.push({
    id: `g_earned_${amt}`, emoji, title: `${fmt(amt)} de Aura Ganha`, desc: `Ganhe ${fmt(amt)} Aura no total (lifetime)`,
    reward: Math.max(50, Math.round(amt / 50)), check: (t) => t.totalAuraEarned >= amt,
  });
}

export const ACHIEVEMENTS = [...MANUAL, ...generated];

const KEY = () => "nuaura_achievements";
const GAMES_PLAYED_KEY = "nuaura_games_played";

export function getUnlocked() {
  try { return JSON.parse(localStorage.getItem(KEY())) || []; }
  catch { return []; }
}

function saveUnlocked(ids) {
  localStorage.setItem(KEY(), JSON.stringify(ids));
}

export function getGamesPlayed() {
  return parseInt(localStorage.getItem(GAMES_PLAYED_KEY) || "0", 10);
}

// Returns array of newly unlocked achievements
export function checkAndUnlock(triggers) {
  // Track games played (firstGame is set on every minigame completion)
  let enriched = { ...triggers };
  if (triggers.firstGame) {
    const gp = getGamesPlayed() + 1;
    localStorage.setItem(GAMES_PLAYED_KEY, String(gp));
    enriched.gamesPlayed = gp;
  }
  // Read persistent metrics from localStorage
  enriched.maxCombo = getMaxCombo();
  enriched.duelWins = getDuelWins();
  enriched.cardsOwned = getOwnedCards().length;
  enriched.totalAuraEarned = getTotalAuraEarned();
  enriched.totalXp = getTotalXp();

  const unlocked = getUnlocked();
  const newlyUnlocked = [];

  for (const ach of ACHIEVEMENTS) {
    if (unlocked.includes(ach.id)) continue;
    if (ach.check && ach.check(enriched)) {
      unlocked.push(ach.id);
      newlyUnlocked.push(ach);
    }
  }

  if (newlyUnlocked.length > 0) saveUnlocked(unlocked);
  return newlyUnlocked;
}