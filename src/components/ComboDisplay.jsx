import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const COMBO_LEVELS = [
  { min: 0, label: null, multiplier: 1, color: "" },
  { min: 2, label: "COMBO", multiplier: 1.25, color: "text-yellow-400" },
  { min: 4, label: "QUENTE 🔥", multiplier: 1.5, color: "text-orange-400" },
  { min: 6, label: "EM CHAMAS 🔥🔥", multiplier: 1.75, color: "text-red-400" },
  { min: 8, label: "IMPARÁVEL ⚡", multiplier: 2.0, color: "text-purple-400" },
  { min: 10, label: "DEUS DA AURA ✨", multiplier: 2.5, color: "text-primary" },
];

export function getComboInfo(combo) {
  let info = COMBO_LEVELS[0];
  for (const level of COMBO_LEVELS) {
    if (combo >= level.min) info = level;
  }
  return info;
}

export default function ComboDisplay({ combo }) {
  const info = getComboInfo(combo);

  useEffect(() => {
    if (combo === 4) {
      // Quente — small burst
      confetti({ particleCount: 40, spread: 60, origin: { x: 0.85, y: 0.25 }, colors: ["#fb923c","#fbbf24","#f9fafb"] });
    } else if (combo === 6) {
      // Em chamas — bigger burst
      confetti({ particleCount: 70, spread: 80, origin: { x: 0.85, y: 0.25 }, colors: ["#ef4444","#fb923c","#fbbf24"] });
    } else if (combo === 8) {
      // Imparável — double burst
      confetti({ particleCount: 90, spread: 100, origin: { y: 0.4 }, colors: ["#a855f7","#818cf8","#c084fc"] });
    } else if (combo === 10) {
      // Deus da Aura — full celebration
      confetti({ particleCount: 150, spread: 120, origin: { y: 0.4 }, colors: ["#a855f7","#fbbf24","#f9fafb","#818cf8","#c084fc"] });
      setTimeout(() => confetti({ particleCount: 80, spread: 160, origin: { x: 0, y: 0.5 }, angle: 60 }), 300);
      setTimeout(() => confetti({ particleCount: 80, spread: 160, origin: { x: 1, y: 0.5 }, angle: 120 }), 300);
    }
  }, [combo]);

  if (combo < 2) return null;

  return (
    <AnimatePresence>
      <motion.div
        key={combo}
        initial={{ scale: 0.7, opacity: 0, y: -10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className="fixed top-20 right-4 z-40 pointer-events-none"
      >
        <div className="bg-card border border-border rounded-2xl px-4 py-2 text-right shadow-xl">
          <motion.p
            key={combo}
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 0.3 }}
            className={`text-2xl font-black leading-none ${info.color}`}
          >
            x{combo}
          </motion.p>
          <p className={`text-[10px] font-black uppercase tracking-widest ${info.color}`}>
            {info.label}
          </p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            {info.multiplier}x Aura
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}