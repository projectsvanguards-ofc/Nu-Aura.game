import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const DIFFICULTY_CONFIG = {
  "Difícil": {
    label: "DESAFIO ÉPICO!",
    badge: "🔥 DIFÍCIL",
    border: "border-yellow-400",
    glow: "shadow-yellow-500/40",
    bg: "bg-yellow-400/20",
    text: "text-yellow-400",
    confettiColors: ["#fbbf24", "#f59e0b", "#a855f7", "#f9fafb", "#f472b6"],
    big: true,
  },
  "Médio": {
    label: "Missão Completa!",
    badge: "✅ COMPLETA",
    border: "border-green-500",
    glow: "shadow-green-500/30",
    bg: "bg-green-500/20",
    text: "text-green-400",
    confettiColors: ["#a855f7", "#fbbf24", "#22c55e", "#f9fafb"],
    big: false,
  },
  "Fácil": {
    label: "Missão Completa!",
    badge: "✅ COMPLETA",
    border: "border-green-500",
    glow: "shadow-green-500/30",
    bg: "bg-green-500/20",
    text: "text-green-400",
    confettiColors: ["#a855f7", "#fbbf24", "#22c55e", "#f9fafb"],
    big: false,
  },
};

export default function MissionCompleteEffect({ reward, difficulty = "Médio", onDone }) {
  const cfg = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG["Médio"];
  const [displayReward, setDisplayReward] = useState(0);

  useEffect(() => {
    // Screen flash for difficult missions
    if (cfg.big) {
      const flash = document.createElement("div");
      flash.style.cssText = "position:fixed;inset:0;z-index:60;background:radial-gradient(circle,hsl(45 100% 60% / 0.35),transparent 70%);pointer-events:none;opacity:0;transition:opacity 0.2s";
      document.body.appendChild(flash);
      requestAnimationFrame(() => { flash.style.opacity = "1"; });
      setTimeout(() => { flash.style.opacity = "0"; }, 250);
      setTimeout(() => flash.remove(), 700);
    }

    const count = cfg.big ? 120 : 80;
    const spread = cfg.big ? 90 : 70;
    confetti({ particleCount: count, spread, origin: { y: 0.5 }, colors: cfg.confettiColors, startVelocity: cfg.big ? 50 : 35 });
    const t2 = setTimeout(() => confetti({ particleCount: cfg.big ? 80 : 50, spread: spread + 30, origin: { y: 0.6 }, colors: cfg.confettiColors }), 200);
    if (cfg.big) {
      const t3 = setTimeout(() => confetti({ particleCount: 100, spread: 360, origin: { y: 0.3 }, colors: cfg.confettiColors, scalar: 0.8 }), 800);
      var t3Clean = t3;
    }
    const t = setTimeout(onDone, cfg.big ? 3500 : 2500);

    // Count-up reward animation
    const end = reward || 0;
    const startTime = Date.now();
    const duration = 1000;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(end * progress);
      setDisplayReward(current);
      if (progress < 1) requestAnimationFrame(tick);
    };
    const raf = requestAnimationFrame(tick);

    return () => { clearTimeout(t); clearTimeout(t2); if (t3Clean) clearTimeout(t3Clean); cancelAnimationFrame(raf); };
    // eslint-disable-next-line
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
      >
        {/* Pulsing glow for difficult missions */}
        {cfg.big && (
          <motion.div
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: [0, 3, 4], opacity: [0.6, 0.3, 0] }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute w-40 h-40 rounded-full bg-yellow-400/30 blur-2xl"
          />
        )}

        {/* Floating sparkles for difficult missions */}
        {cfg.big && Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={`spark-${i}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              y: [0, -40 - i * 10],
              x: [0, (i % 2 ? 1 : -1) * (20 + i * 5)],
            }}
            transition={{ duration: 2, delay: 0.2 + i * 0.1, repeat: Infinity, repeatDelay: 0.3 }}
            className="absolute text-lg"
            style={{ left: "50%", top: "50%" }}
          >
            {["✨", "🔥", "💫", "⭐"][i % 4]}
          </motion.div>
        ))}

        <motion.div
          initial={{ scale: 0.3, y: 50, opacity: 0, rotateZ: cfg.big ? -5 : 0 }}
          animate={{ scale: 1, y: 0, opacity: 1, rotateZ: 0 }}
          exit={{ scale: 0.8, y: -30, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className={`relative bg-card border-2 ${cfg.border} rounded-3xl px-8 py-6 text-center shadow-2xl ${cfg.glow}`}
        >
          {/* Pulsing glow behind card */}
          <motion.div
            animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.08, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className={`absolute inset-0 rounded-3xl ${cfg.bg} blur-xl -z-10`}
          />

          {/* Difficulty badge */}
          <motion.div
            initial={{ scale: 0, rotate: -15 }}
            animate={{ scale: 1, rotate: -8 }}
            transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
            className={`absolute -top-3 -right-3 ${cfg.bg} ${cfg.text} text-[10px] font-black px-3 py-1 rounded-full border ${cfg.border}`}
          >
            {cfg.badge}
          </motion.div>

          <motion.div
            animate={{ rotate: [0, -10, 10, -5, 0], scale: [1, 1.3, 1] }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-5xl mb-2"
          >
            {cfg.big ? "🔥" : "✅"}
          </motion.div>

          <p className={`text-xs font-black uppercase tracking-widest ${cfg.text} mb-1`}>{cfg.label}</p>
          <div className="text-3xl font-black text-yellow-400 tabular-nums">+{displayReward.toLocaleString("pt-BR")} ✨</div>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.5, delay: 0.3 }}
            className={`h-1.5 bg-gradient-to-r from-primary to-accent rounded-full mt-3 mx-auto`}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}