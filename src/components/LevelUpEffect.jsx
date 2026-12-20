import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getLevelInfo } from "../lib/xpSystem";
import confetti from "canvas-confetti";

export default function LevelUpEffect({ xp, onDone, onShare }) {
  const info = getLevelInfo(xp);
  const [displayLevel, setDisplayLevel] = useState(Math.max(1, info.current.level - 1));

  useEffect(() => {
    // Screen flash + multi-stage confetti
    const flash = document.createElement("div");
    flash.style.cssText = "position:fixed;inset:0;z-index:60;background:radial-gradient(circle,hsl(270 100% 70% / 0.4),transparent 70%);pointer-events:none;opacity:0;transition:opacity 0.15s";
    document.body.appendChild(flash);
    requestAnimationFrame(() => { flash.style.opacity = "1"; });
    setTimeout(() => { flash.style.opacity = "0"; }, 200);
    setTimeout(() => flash.remove(), 600);

    const colors = ["#a855f7", "#c084fc", "#fbbf24", "#f9fafb", "#818cf8", "#f472b6"];
    const burst = () => {
      confetti({ particleCount: 150, spread: 85, origin: { y: 0.5 }, colors, startVelocity: 45 });
      confetti({ particleCount: 80, spread: 120, origin: { x: 0, y: 0.6 }, angle: 60, colors, startVelocity: 40 });
      confetti({ particleCount: 80, spread: 120, origin: { x: 1, y: 0.6 }, angle: 120, colors, startVelocity: 40 });
    };
    burst();
    const t2 = setTimeout(burst, 500);
    const t3 = setTimeout(() => confetti({ particleCount: 100, spread: 360, origin: { y: 0.3 }, colors, scalar: 0.8 }), 1200);
    const t = setTimeout(onDone, 4000);

    // Count-up level animation
    const start = Math.max(1, info.current.level - 1);
    const end = info.current.level;
    const startTime = Date.now();
    const duration = 800;
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.round(start + (end - start) * progress);
      setDisplayLevel(current);
      if (progress < 1) requestAnimationFrame(tick);
    };
    const raf = requestAnimationFrame(tick);

    return () => { clearTimeout(t); clearTimeout(t2); clearTimeout(t3); cancelAnimationFrame(raf); flash.remove(); };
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
        {/* Dark overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.75, 0.6] }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-black/60"
        />

        {/* Expanding glow ring */}
        <motion.div
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: [0, 3, 4], opacity: [0.8, 0.3, 0] }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute w-40 h-40 rounded-full bg-primary/30 blur-2xl"
        />

        {/* Rays */}
        {Array.from({ length: 16 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scaleY: 0, opacity: 0.7 }}
            animate={{ scaleY: [0, 5, 0], opacity: [0.7, 0.4, 0] }}
            transition={{ duration: 1.8, delay: i * 0.04, repeat: Infinity, repeatDelay: 0.5 }}
            style={{
              position: "absolute",
              width: 3,
              height: 200,
              background: "linear-gradient(to top, transparent, hsl(270 100% 65%))",
              transformOrigin: "bottom center",
              transform: `rotate(${i * 22.5}deg) translateY(-50%)`,
            }}
          />
        ))}

        {/* Floating sparkles */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={`spark-${i}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              y: [0, -40 - i * 10],
              x: [0, (i % 2 ? 1 : -1) * (20 + i * 5)],
            }}
            transition={{ duration: 2, delay: 0.3 + i * 0.1, repeat: Infinity, repeatDelay: 0.3 }}
            className="absolute text-xl"
            style={{ left: "50%", top: "50%" }}
          >
            {["✨", "⭐", "💫", "🌟"][i % 4]}
          </motion.div>
        ))}

        {/* Card */}
        <motion.div
          initial={{ scale: 0.3, y: 60, opacity: 0, rotateZ: -5 }}
          animate={{ scale: 1, y: 0, opacity: 1, rotateZ: 0 }}
          exit={{ scale: 0.8, y: -40, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="relative z-10 bg-card border-2 border-primary rounded-3xl px-10 py-8 text-center shadow-2xl shadow-primary/40"
        >
          {/* Pulsing glow behind card */}
          <motion.div
            animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl -z-10"
          />

          {/* NOVO NÍVEL stamp */}
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: -8 }}
            transition={{ type: "spring", stiffness: 300, delay: 0.3 }}
            className="absolute -top-3 -right-3 bg-yellow-400 text-black text-[10px] font-black px-3 py-1 rounded-full shadow-lg"
          >
            NOVO NÍVEL!
          </motion.div>

          <motion.p
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-xs font-black uppercase tracking-widest text-primary mb-2"
          >
            ⬆ Subiu de Nível!
          </motion.p>

          <motion.div
            animate={{ scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-6xl mb-3"
          >
            {info.current.emoji}
          </motion.div>

          <p className="text-5xl font-black mb-1 tabular-nums">{displayLevel}</p>
          <p className="text-xl text-primary font-bold">{info.current.title}</p>

          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2.5, delay: 0.5 }}
            className="h-1.5 bg-gradient-to-r from-primary to-accent rounded-full mt-4"
          />

          {onShare && (
            <button
              onClick={(e) => { e.stopPropagation(); onShare(); }}
              className="mt-4 px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold pointer-events-auto hover:bg-primary/90 transition-colors"
            >
              📸 Compartilhar Card
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}