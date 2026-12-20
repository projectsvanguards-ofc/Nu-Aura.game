import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

// Shows a full-screen burst when player earns a large aura amount
export default function BigAuraEffect({ amount, onDone }) {
  useEffect(() => {
    // Confetti explosion on big aura gain
    confetti({ particleCount: 100, spread: 100, origin: { y: 0.5 }, colors: ["#a855f7","#fbbf24","#f9fafb","#c084fc","#facc15"] });
    setTimeout(() => {
      confetti({ particleCount: 60, angle: 60, spread: 80, origin: { x: 0, y: 0.6 }, colors: ["#a855f7","#fbbf24","#f9fafb"] });
      confetti({ particleCount: 60, angle: 120, spread: 80, origin: { x: 1, y: 0.6 }, colors: ["#a855f7","#fbbf24","#f9fafb"] });
    }, 250);
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, []);

  const particles = Array.from({ length: 16 }, (_, i) => ({
    id: i,
    angle: (i / 16) * 360,
    dist: 80 + Math.random() * 60,
  }));

  return (
    <AnimatePresence>
      {amount !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
        >
          {/* Backdrop flash */}
          <motion.div
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-0 bg-purple-500/20"
          />

          {/* Particles */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos((p.angle * Math.PI) / 180) * p.dist,
                y: Math.sin((p.angle * Math.PI) / 180) * p.dist,
                opacity: 0,
                scale: 0.3,
              }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute text-xl"
            >
              ✨
            </motion.div>
          ))}

          {/* Main number burst */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.3, 1], opacity: [0, 1, 1] }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5, times: [0, 0.5, 1] }}
            className="relative flex flex-col items-center"
          >
            <motion.div
              animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-6xl mb-2"
            >
              ✨
            </motion.div>
            <div className="text-4xl font-black text-yellow-400 drop-shadow-lg">
              +{amount.toLocaleString("pt-BR")}
            </div>
            <div className="text-lg font-bold text-primary mt-1">AURA!</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}