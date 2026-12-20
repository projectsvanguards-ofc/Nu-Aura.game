import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { RARITY_CONFIG } from "../lib/memeCards";
import { openChest } from "../lib/chests";
import { SFX } from "../lib/audioManager";

export default function ChestReward({ chest, onClose }) {
  const [stage, setStage] = useState("idle"); // idle | opening | reveal
  const [revealed, setRevealed] = useState([]);
  const [cards, setCards] = useState([]);

  useEffect(() => {
    if (!chest) return;
    setStage("idle");
  }, [chest]);

  const handleOpen = () => {
    SFX.bigAura();
    setStage("opening");
    const earned = openChest(chest);
    setCards(earned);
    setTimeout(() => {
      setStage("reveal");
      // Reveal cards one by one
      earned.forEach((entry, idx) => {
        setTimeout(() => {
          setRevealed((r) => [...r, idx]);
          if (entry.card.rarity === "lendário" || entry.card.rarity === "épico") {
            confetti({
              particleCount: 60,
              spread: 70,
              origin: { y: 0.6 },
              colors: ["#fbbf24", "#a855f7", "#22d3ee"],
            });
          }
        }, idx * 450);
      });
    }, 1100);
  };

  if (!chest) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 backdrop-blur-md px-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="relative w-full max-w-md bg-card border border-border rounded-3xl p-6 text-center shadow-2xl"
      >
        {/* Header */}
        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${chest.border} bg-gradient-to-r ${chest.bg} mb-4`}>
          <span className={`text-xs font-black ${chest.color}`}>{chest.emoji} {chest.name}</span>
        </div>

        <AnimatePresence mode="wait">
          {stage === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                className={`text-8xl mb-4 drop-shadow-[0_0_30px_rgba(250,204,21,0.4)] ${chest.glow} shadow-2xl rounded-full`}
              >
                {chest.emoji}
              </motion.div>
              <h2 className="text-2xl font-black mb-1">Você conquistou um baú!</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Abra para revelar {chest.cardCount} cartas colecionáveis
              </p>
              <button
                onClick={handleOpen}
                className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all animate-pulse-glow"
              >
                🔓 ABRIR BAÚ
              </button>
              <button
                onClick={onClose}
                className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Guardar para depois
              </button>
            </motion.div>
          )}

          {stage === "opening" && (
            <motion.div key="opening" className="py-16" exit={{ opacity: 0 }}>
              <motion.div
                animate={{ scale: [1, 1.2, 1, 1.3, 1], rotate: [0, -5, 5, -5, 0] }}
                transition={{ duration: 1, ease: "easeInOut" }}
                className="text-8xl"
              >
                {chest.emoji}
              </motion.div>
              <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 0.6, repeat: Infinity }}
                className="text-sm font-bold text-muted-foreground mt-4"
              >
                Abrindo...
              </motion.p>
            </motion.div>
          )}

          {stage === "reveal" && (
            <motion.div key="reveal" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <h2 className="text-2xl font-black mb-1">🎉 Cartas obtidas!</h2>
              <p className="text-muted-foreground text-xs mb-5">Toque para ver — as novas brilham</p>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {cards.map((entry, idx) => {
                  const isShown = revealed.includes(idx);
                  const cfg = RARITY_CONFIG[entry.card.rarity];
                  return (
                    <motion.div
                      key={entry.card.id}
                      initial={{ scale: 0, rotateY: 90 }}
                      animate={isShown ? { scale: 1, rotateY: 0 } : { scale: 0.8, rotateY: 90, opacity: 0.4 }}
                      transition={{ type: "spring", stiffness: 200 }}
                      className={`relative rounded-xl border-2 p-2 bg-card ${cfg.bg} ${cfg.glow} shadow-lg`}
                    >
                      <div className="text-3xl">{entry.card.emoji}</div>
                      <div className="text-[10px] font-bold leading-tight mt-1 truncate">{entry.card.name}</div>
                      <div className={`text-[9px] font-black ${cfg.color}`}>{cfg.label}</div>
                      {entry.isNew && isShown && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.2, type: "spring" }}
                          className="absolute -top-1.5 -right-1.5 text-[8px] font-black bg-green-500 text-white px-1.5 py-0.5 rounded-full"
                        >
                          NOVA
                        </motion.span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
              <button
                onClick={onClose}
                className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
              >
                {revealed.length === cards.length ? "✅ Coletar" : "Pular animação"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}