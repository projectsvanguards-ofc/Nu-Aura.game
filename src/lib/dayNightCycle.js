// Ciclo Dia/Noite — muda com a hora real do dia
export function getTimeOfDay(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}

export const CYCLE_CONFIG = {
  dawn:  { label: "Amanhecer",  emoji: "🌅", auraMult: 1.10, tint: "from-orange-500/10 to-amber-500/5", desc: "A energia desperta — Aura +10%" },
  day:   { label: "Dia",        emoji: "☀️", auraMult: 1.15, tint: "from-amber-400/10 to-yellow-300/5", desc: "Pico dourado — Aura +15%" },
  dusk:  { label: "Crepúsculo",  emoji: "🌇", auraMult: 1.10, tint: "from-rose-500/10 to-purple-500/5", desc: "O sol se põe — Aura +10%" },
  night: { label: "Madrugada",  emoji: "🌙", auraMult: 0.90, tint: "from-indigo-600/15 to-slate-700/10", desc: "Calmaria noturna — Aura -10%" },
};

export const getCurrentCycle = () => CYCLE_CONFIG[getTimeOfDay()];
export const getCycleMultiplier = () => getCurrentCycle().auraMult;