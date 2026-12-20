import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RARITY_CONFIG } from "../lib/memeCards";
import confetti from "canvas-confetti";

const RARITY_GLOW = {
  comum:    "shadow-[0_0_40px_10px_rgba(148,163,184,0.5)]",
  incomum:  "shadow-[0_0_50px_14px_rgba(74,222,128,0.6)]",
  raro:     "shadow-[0_0_60px_16px_rgba(96,165,250,0.7)]",
  épico:    "shadow-[0_0_70px_20px_rgba(192,132,252,0.8)]",
  lendário: "shadow-[0_0_80px_24px_rgba(250,204,21,0.9)]",
};

const RARITY_BORDER = {
  comum:    "border-slate-400",
  incomum:  "border-green-400",
  raro:     "border-blue-400",
  épico:    "border-purple-400",
  lendário: "border-yellow-400",
};

export default function NewCardNotification({ cards, onDismiss }) {
  const [flipped, setFlipped] = useState(false);

  const card = cards?.[0];

  useEffect(() => {
    if (!card) return;
    setFlipped(false);
    // Start flip after a short delay
    const t1 = setTimeout(() => setFlipped(true), 400);
    // Fire confetti on reveal
    const t2 = setTimeout(() => {
      const colors = card.rarity === "lendário"
        ? ["#fbbf24", "#f59e0b", "#fef08a", "#fff"]
        : card.rarity === "épico"
        ? ["#a855f7", "#c084fc", "#e9d5ff", "#fff"]
        : card.rarity === "raro"
        ? ["#60a5fa", "#3b82f6", "#bfdbfe", "#fff"]
        : ["#a3a3a3", "#d4d4d4", "#fff"];
      confetti({ particleCount: 80, spread: 100, origin: { y: 0.5 }, colors });
    }, 900);
    // Auto dismiss
    const t3 = setTimeout(onDismiss, 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [card?.id]);

  if (!card) return null;

  const cfg = RARITY_CONFIG[card.rarity];
  const glow = RARITY_GLOW[card.rarity];
  const border = RARITY_BORDER[card.rarity];

  return (
    <AnimatePresence>
      <motion.div
        key={card.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 cursor-pointer"
        onClick={onDismiss}
      >
        {/* Radial light burst */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: flipped ? 2.5 : 0, opacity: flipped ? [0, 0.4, 0] : 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className={`absolute w-64 h-64 rounded-full blur-3xl pointer-events-none ${
            card.rarity === "lendário" ? "bg-yellow-400" :
            card.rarity === "épico" ? "bg-purple-500" :
            card.rarity === "raro" ? "bg-blue-400" : "bg-slate-400"
          }`}
        />

        {/* 3D flip container */}
        <div style={{ perspective: 900 }}>
          <motion.div
            initial={{ rotateY: 180, scale: 0.6 }}
            animate={{ rotateY: flipped ? 0 : 180, scale: flipped ? 1 : 0.6 }}
            transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Card back (shown while flipping in) */}
            <div
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", position: "absolute", inset: 0 }}
              className={`w-64 h-80 rounded-3xl border-2 ${border} bg-card flex items-center justify-center text-6xl`}
            >
              🃏
            </div>

            {/* Card front */}
            <motion.div
              style={{ backfaceVisibility: "hidden" }}
              animate={flipped ? {
                boxShadow: [
                  "0 0 0px 0px rgba(255,255,255,0)",
                  `0 0 60px 20px rgba(255,255,255,0.3)`,
                  "0 0 20px 6px rgba(255,255,255,0.1)",
                ],
              } : {}}
              transition={{ duration: 1.5, delay: 0.3 }}
              className={`w-64 h-80 rounded-3xl border-2 ${border} bg-card flex flex-col items-center justify-center gap-3 px-5 text-center ${glow}`}
            >
              {/* Shimmer overlay */}
              {flipped && (
                <motion.div
                  initial={{ x: "-100%", opacity: 0.6 }}
                  animate={{ x: "200%", opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  className="absolute inset-0 rounded-3xl pointer-events-none overflow-hidden"
                  style={{
                    background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.35) 50%, transparent 60%)",
                  }}
                />
              )}

              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: flipped ? 1 : 0.5, opacity: flipped ? 1 : 0 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 300 }}
                className="text-7xl"
              >
                {card.emoji}
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: flipped ? 0 : 20, opacity: flipped ? 1 : 0 }}
                transition={{ delay: 0.65 }}
              >
                <p className={`text-xs font-black uppercase tracking-widest ${cfg.color}`}>
                  🃏 {cfg.label}!
                </p>
                <p className="font-black text-lg mt-1">{card.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
              </motion.div>

              {flipped && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  className="text-xs text-muted-foreground absolute bottom-4"
                >
                  Toque para fechar
                </motion.p>
              )}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}