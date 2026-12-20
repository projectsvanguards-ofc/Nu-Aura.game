import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AchievementUnlock({ achievements, onDismiss }) {
  // Auto-dismiss after 4s per achievement (queue handled by parent)
  useEffect(() => {
    if (achievements.length === 0) return;
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [achievements]);

  const ach = achievements[0];

  return (
    <AnimatePresence>
      {ach && (
        <motion.div
          key={ach.id}
          initial={{ opacity: 0, y: -80, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -60, scale: 0.85 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          onClick={onDismiss}
          className="fixed top-6 left-1/2 -translate-x-1/2 z-50 cursor-pointer"
          style={{ minWidth: 300, maxWidth: 380 }}
        >
          <div className="bg-card border border-yellow-500/60 shadow-2xl shadow-yellow-500/20 rounded-2xl px-5 py-4 flex items-center gap-4">
            {/* Glow ring */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-2xl shadow-lg shadow-yellow-400/30 shrink-0">
              {ach.emoji}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-yellow-400 mb-0.5">🏆 Conquista Desbloqueada!</p>
              <p className="font-black text-base leading-tight">{ach.title}</p>
              <p className="text-xs text-muted-foreground leading-snug mt-0.5">{ach.desc}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-yellow-400 font-black text-sm">+{ach.reward.toLocaleString("pt-BR")}</p>
              <p className="text-[10px] text-muted-foreground">aura</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}