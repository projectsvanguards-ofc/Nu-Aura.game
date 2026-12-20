import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

const formatMilestone = (n) => {
  if (n >= 1000000) return `${n / 1000000}M`;
  if (n >= 1000) return `${n / 1000}K`;
  return String(n);
};

export default function AuraMilestoneEffect({ milestone, onDone }) {
  useEffect(() => {
    const burst = () => {
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 }, colors: ["#a855f7", "#fbbf24", "#f9fafb", "#c084fc", "#facc15", "#22c55e"] });
      confetti({ particleCount: 80, angle: 60, spread: 120, origin: { x: 0, y: 0.6 }, colors: ["#a855f7", "#fbbf24", "#f9fafb"] });
      confetti({ particleCount: 80, angle: 120, spread: 120, origin: { x: 1, y: 0.6 }, colors: ["#a855f7", "#fbbf24", "#f9fafb"] });
    };
    burst();
    const t2 = setTimeout(burst, 500);
    const t = setTimeout(onDone, 3500);
    return () => { clearTimeout(t); clearTimeout(t2); };
    // eslint-disable-next-line
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.7, 0.5] }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-black/60"
        />
        {Array.from({ length: 12 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0, opacity: 0.6 }}
            animate={{ scaleY: [0, 4, 0], opacity: [0.6, 0.3, 0] }}
            transition={{ duration: 1.5, delay: i * 0.05 }}
            style={{
              position: "absolute",
              width: 3,
              height: 200,
              background: "linear-gradient(to top, transparent, hsl(45 100% 50%))",
              transformOrigin: "bottom center",
              transform: `rotate(${i * 30}deg) translateY(-50%)`,
            }}
          />
        ))}
        <motion.div
          initial={{ scale: 0.5, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.8, y: -40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="relative z-10 bg-card border-2 border-yellow-500 rounded-3xl px-10 py-8 text-center shadow-2xl shadow-yellow-500/30"
        >
          <p className="text-xs font-black uppercase tracking-widest text-yellow-400 mb-2">🏆 Marco Alcançado!</p>
          <motion.div
            animate={{ rotate: [0, -10, 10, -5, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-6xl mb-3"
          >
            💎
          </motion.div>
          <div className="text-4xl font-black text-yellow-400">{formatMilestone(milestone)} ✨</div>
          <p className="text-sm text-muted-foreground mt-2">De Aura acumulada!</p>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, delay: 0.5 }}
            className="h-1 bg-yellow-500 rounded-full mt-4"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}