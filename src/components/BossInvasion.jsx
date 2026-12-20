import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentCycle, getTimeOfDay } from "../lib/dayNightCycle";

const KEY = "nuaura_boss_state";
const BOSS = {
  dawn:  { emoji: "🐲", name: "Dragão do Amanhecer",   hp: 800,  reward: 120 },
  day:   { emoji: "👹", name: "Ogre do Meio-Dia",      hp: 1200, reward: 180 },
  dusk:  { emoji: "🦇", name: "Morcego Crepuscular",   hp: 900,  reward: 140 },
  night: { emoji: "👻", name: "Fantasma da Madrugada", hp: 1000, reward: 200 },
};

function loadState(boss) {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    const today = new Date().toDateString();
    const period = getTimeOfDay();
    if (!raw || raw.date !== today || raw.period !== period) return { date: today, period, hp: boss.hp, maxHp: boss.hp, defeated: false };
    return raw;
  } catch {
    return { date: new Date().toDateString(), period: getTimeOfDay(), hp: boss.hp, maxHp: boss.hp, defeated: false };
  }
}

export default function BossInvasion({ onReward }) {
  const periodKey = getTimeOfDay();
  const boss = BOSS[periodKey];
  const [state, setState] = useState(() => {
    const s = loadState(boss);
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  });
  const [hitFx, setHitFx] = useState(null);
  const [showReward, setShowReward] = useState(false);

  if (state.defeated) return null;

  const attack = () => {
    const dmg = 15 + Math.floor(Math.random() * 35);
    const newHp = Math.max(0, state.hp - dmg);
    setHitFx(dmg);
    setTimeout(() => setHitFx(null), 400);
    const next = { ...state, hp: newHp };
    if (newHp === 0) {
      next.defeated = true;
      setShowReward(true);
      onReward(boss.reward);
    }
    setState(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };

  const hpPct = (state.hp / state.maxHp) * 100;

  return (
    <div className="max-w-md mx-auto px-4 pb-3">
      <AnimatePresence>
        {showReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowReward(false)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div initial={{ y: 20, scale: 0.9 }} animate={{ y: 0, scale: 1 }} className="bg-card border border-yellow-500/50 rounded-3xl p-8 text-center max-w-xs">
              <div className="text-6xl mb-3">🎉</div>
              <h3 className="text-xl font-black mb-1">Boss Derrotado!</h3>
              <p className="text-sm text-muted-foreground mb-4">Você venceu {boss.name}!</p>
              <div className="text-3xl font-black text-yellow-400 mb-4">+{boss.reward} ✨</div>
              <button onClick={() => setShowReward(false)} className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm">Legal!</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-2xl border border-red-500/40 bg-gradient-to-b from-red-500/10 to-card overflow-hidden">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-red-400">⚔️ INVASÃO DE BOSS</p>
            <p className="text-sm font-black">{boss.name}</p>
          </div>
          <span className="text-xs text-muted-foreground">{state.hp}/{state.maxHp} HP</span>
        </div>

        <div className="relative flex items-center justify-center py-4 cursor-pointer select-none" onClick={attack}>
          <motion.div
            animate={hitFx ? { x: [0, -6, 6, 0], scale: [1, 0.95, 1.05, 1] } : { y: [-2, 2, -2] }}
            transition={hitFx ? { duration: 0.4 } : { duration: 3, repeat: Infinity }}
            className="text-7xl drop-shadow-[0_0_15px_rgba(255,0,0,0.4)]"
          >
            {boss.emoji}
          </motion.div>
          <AnimatePresence>
            {hitFx && (
              <motion.span
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -40 }}
                exit={{ opacity: 0 }}
                className="absolute text-2xl font-black text-red-400"
              >
                -{hitFx}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="px-4 pb-3">
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <motion.div animate={{ width: `${hpPct}%` }} className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" />
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">Toque no boss para atacar! Derrote e ganhe {boss.reward} ✨</p>
        </div>
      </div>
    </div>
  );
}