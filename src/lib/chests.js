// Chest reward system for duel victories
import { MEME_CARDS, addCard } from "./memeCards";

export const CHESTS = {
  madeira: {
    id: "madeira",
    name: "Baú de Madeira",
    emoji: "🪵",
    cardCount: 3,
    color: "text-amber-600",
    border: "border-amber-700/50",
    bg: "from-amber-900/30 to-amber-800/10",
    glow: "shadow-amber-700/20",
    // rarity weights for rolls
    weights: { comum: 80, incomum: 18, raro: 2, "épico": 0, "lendário": 0 },
  },
  prata: {
    id: "prata",
    name: "Baú de Prata",
    emoji: "🥈",
    cardCount: 4,
    color: "text-slate-300",
    border: "border-slate-400/50",
    bg: "from-slate-700/30 to-slate-600/10",
    glow: "shadow-slate-400/20",
    weights: { comum: 55, incomum: 35, raro: 9, "épico": 1, "lendário": 0 },
  },
  ouro: {
    id: "ouro",
    name: "Baú de Ouro",
    emoji: "🥇",
    cardCount: 5,
    color: "text-yellow-400",
    border: "border-yellow-500/50",
    bg: "from-yellow-700/30 to-yellow-600/10",
    glow: "shadow-yellow-500/30",
    weights: { comum: 35, incomum: 35, raro: 22, "épico": 7, "lendário": 1 },
  },
  diamante: {
    id: "diamante",
    name: "Baú Lendário",
    emoji: "💎",
    cardCount: 6,
    color: "text-cyan-300",
    border: "border-cyan-400/50",
    bg: "from-cyan-700/30 to-fuchsia-600/10",
    glow: "shadow-cyan-400/40",
    weights: { comum: 10, incomum: 25, raro: 35, "épico": 22, "lendário": 8 },
  },
};

// Bet thresholds determine chest quality — bigger bets, better chests
export function getChestForBet(bet) {
  if (bet >= 2500) return CHESTS.diamante;
  if (bet >= 1000) return CHESTS.ouro;
  if (bet >= 250) return CHESTS.prata;
  return CHESTS.madeira;
}

function rollRarity(weights) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  let roll = Math.random() * total;
  for (const [rarity, w] of Object.entries(weights)) {
    roll -= w;
    if (roll <= 0) return rarity;
  }
  return "comum";
}

// Generate a set of random cards for the chest and add them to the collection.
// Returns array of { card, isNew }
export function openChest(chest) {
  const results = [];
  const usedIds = new Set();
  for (let i = 0; i < chest.cardCount; i++) {
    const rarity = rollRarity(chest.weights);
    // pick a random card of that rarity (avoid immediate dupes within same chest)
    let candidates = MEME_CARDS.filter((c) => c.rarity === rarity && !usedIds.has(c.id));
    if (candidates.length === 0) candidates = MEME_CARDS.filter((c) => !usedIds.has(c.id));
    if (candidates.length === 0) break;
    const card = candidates[Math.floor(Math.random() * candidates.length)];
    usedIds.add(card.id);
    const isNew = addCard(card.id);
    results.push({ card, isNew });
  }
  return results;
}