// Duel history tracking — persisted in localStorage
const HISTORY_KEY = "nuaura_duel_history";
const TOTAL_EARNED_KEY = "nuaura_total_aura_earned";

export function getDuelHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch { return []; }
}

export function addDuelRecord(record) {
  const history = getDuelHistory();
  const entry = {
    id: Date.now() + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    ...record,
  };
  const updated = [entry, ...history].slice(0, 100);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return entry;
}

export function clearDuelHistory() {
  localStorage.removeItem(HISTORY_KEY);
}

// Lifetime Aura earned tracker
export function getTotalAuraEarned() {
  return parseInt(localStorage.getItem(TOTAL_EARNED_KEY) || "0", 10);
}

export function addTotalAuraEarned(amount) {
  if (amount > 0) {
    const current = getTotalAuraEarned();
    localStorage.setItem(TOTAL_EARNED_KEY, String(current + amount));
  }
}

// Duel stats derived from history
export function getDuelStats() {
  const history = getDuelHistory();
  const wins = history.filter((h) => h.result === "win").length;
  const losses = history.filter((h) => h.result === "loss").length;
  const ties = history.filter((h) => h.result === "tie").length;
  const totalAuraFromDuels = history.reduce((sum, h) => sum + (h.auraDelta || 0), 0);
  return {
    total: history.length,
    wins,
    losses,
    ties,
    winRate: history.length ? Math.round((wins / history.length) * 100) : 0,
    totalAuraFromDuels,
  };
}