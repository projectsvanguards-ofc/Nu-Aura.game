// Trophy system — earned by milestones & tournament participation
export const TROPHIES = [
  // Victory milestones
  { id: "first_win",       emoji: "🥇", name: "Primeira Vitória",       desc: "Ganhe o primeiro duelo",               category: "duelo" },
  { id: "win_5",           emoji: "⚔️",  name: "Guerreiro",              desc: "Vença 5 duelos",                       category: "duelo" },
  { id: "win_20",          emoji: "🛡️",  name: "Veterano de Duelos",    desc: "Vença 20 duelos",                      category: "duelo" },
  // Aura milestones
  { id: "aura_1k",         emoji: "✨",  name: "Mil de Aura",            desc: "Acumule 1.000 Aura",                   category: "aura" },
  { id: "aura_10k",        emoji: "💎",  name: "Dez Mil de Aura",        desc: "Acumule 10.000 Aura",                  category: "aura" },
  { id: "aura_50k",        emoji: "🌌",  name: "Cinquenta Mil de Aura",  desc: "Acumule 50.000 Aura",                  category: "aura" },
  // Level milestones
  { id: "level_5",         emoji: "🔮",  name: "Nível 5",                desc: "Alcance o nível 5",                    category: "nível" },
  { id: "level_8",         emoji: "🔱",  name: "Nível 8 — Mítico",       desc: "Alcance o nível 8",                    category: "nível" },
  { id: "level_10",        emoji: "👑",  name: "Deus da Aura",           desc: "Alcance o nível máximo",               category: "nível" },
  // Combo milestones
  { id: "combo_5",         emoji: "🔥",  name: "Em Chamas",              desc: "Alcance um combo de 5",                category: "combo" },
  { id: "combo_10",        emoji: "⚡",  name: "Imparável",              desc: "Alcance um combo de 10",               category: "combo" },
  // Battle pass
  { id: "bp_complete",     emoji: "🌟",  name: "Passe Completo",         desc: "Complete o Battle Pass",               category: "passe" },
  // Tournament participation
  { id: "tournament_top3", emoji: "🏆",  name: "Pódio do Torneio",       desc: "Fique no top 3 de um torneio",         category: "torneio" },
  { id: "tournament_part", emoji: "🎖️",  name: "Participante",           desc: "Participe de pelo menos 1 torneio",    category: "torneio" },
  // Collection
  { id: "cards_5",         emoji: "🃏",  name: "Colecionador",           desc: "Colecione 5 cartas de memes",          category: "cartas" },
  { id: "cards_all",       emoji: "📚",  name: "Coleção Completa",        desc: "Colete todas as cartas de memes",      category: "cartas" },
];

const KEY = "nuaura_trophies";

export function getEarnedTrophies() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}

export function awardTrophy(id) {
  const earned = getEarnedTrophies();
  if (!earned.includes(id)) {
    earned.push(id);
    localStorage.setItem(KEY, JSON.stringify(earned));
    return TROPHIES.find((t) => t.id === id) || null;
  }
  return null;
}

export function checkAndAwardTrophies(triggers) {
  const newTrophies = [];
  const tryAward = (id) => { const t = awardTrophy(id); if (t) newTrophies.push(t); };

  if (triggers.duelWins >= 1) tryAward("first_win");
  if (triggers.duelWins >= 5) tryAward("win_5");
  if (triggers.duelWins >= 20) tryAward("win_20");
  if (triggers.totalAura >= 1000) tryAward("aura_1k");
  if (triggers.totalAura >= 10000) tryAward("aura_10k");
  if (triggers.totalAura >= 50000) tryAward("aura_50k");
  if (triggers.level >= 5) tryAward("level_5");
  if (triggers.level >= 8) tryAward("level_8");
  if (triggers.level >= 10) tryAward("level_10");
  if (triggers.maxCombo >= 5) tryAward("combo_5");
  if (triggers.maxCombo >= 10) tryAward("combo_10");
  if (triggers.bpComplete) tryAward("bp_complete");
  if (triggers.tournamentParticipated) tryAward("tournament_part");
  if (triggers.tournamentTop3) tryAward("tournament_top3");
  if (triggers.cardsOwned >= 5) tryAward("cards_5");
  if (triggers.cardsOwned >= 17) tryAward("cards_all");

  return newTrophies;
}

// Persistent duel win counter
const DUEL_WINS_KEY = "nuaura_duel_wins";
export const getDuelWins = () => parseInt(localStorage.getItem(DUEL_WINS_KEY) || "0", 10);
export const addDuelWin = () => localStorage.setItem(DUEL_WINS_KEY, String(getDuelWins() + 1));

// Persistent max combo tracker
const MAX_COMBO_KEY = "nuaura_max_combo";
export const getMaxCombo = () => parseInt(localStorage.getItem(MAX_COMBO_KEY) || "0", 10);
export const updateMaxCombo = (combo) => { if (combo > getMaxCombo()) localStorage.setItem(MAX_COMBO_KEY, String(combo)); };