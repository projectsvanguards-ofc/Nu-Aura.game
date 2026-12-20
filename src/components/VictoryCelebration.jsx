import { useEffect } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

export default function VictoryCelebration() {
  useEffect(() => {
    // Multi-stage confetti bursts for a grand feel
    const fire = (particleRatio, opts) => {
      confetti({
        origin: { y: 0.7 },
        ...opts,
        particleCount: Math.floor(200 * particleRatio),
      });
    };

    const burst = () => {
      fire(0.25, { spread: 26, startVelocity: 55 });
      fire(0.2, { spread: 60 });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
      fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
      fire(0.1, { spread: 120, startVelocity: 45 });
    };

    // Initial big burst
    burst();
    // Sustained confetti rain
    const end = Date.now() + 3500;
    const interval = setInterval(() => {
      if (Date.now() > end) { clearInterval(interval); return; }
      confetti({
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        origin: { x: Math.random(), y: Math.random() - 0.2 },
        colors: ["#a855f7", "#eab308", "#22c55e", "#ec4899", "#3b82f6"],
        scalar: 1.1,
      });
    }, 220);
    // Side cannons
    setTimeout(() => {
      confetti({ particleCount: 80, spread: 70, origin: { x: 0, y: 0.6 }, angle: 60 });
      confetti({ particleCount: 80, spread: 70, origin: { x: 1, y: 0.6 }, angle: 120 });
    }, 400);

    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center overflow-hidden"
    >
      {/* Radial light rays */}
      <motion.div
        initial={{ scale: 0, rotate: 0 }}
        animate={{ scale: 3, rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute w-[200vmax] h-[200vmax] opacity-30"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(250,204,21,0.25) 10deg, transparent 20deg, rgba(168,85,247,0.25) 30deg, transparent 40deg, rgba(250,204,21,0.25) 50deg, transparent 60deg, rgba(168,85,247,0.25) 70deg, transparent 80deg, rgba(250,204,21,0.25) 90deg, transparent 100deg, rgba(168,85,247,0.25) 110deg, transparent 120deg)",
        }}
      />

      {/* Central "VITÓRIA" badge */}
      <motion.div
        initial={{ scale: 0, rotate: -12, y: 40 }}
        animate={{ scale: 1, rotate: 0, y: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.15 }}
        className="relative"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="text-center"
        >
          <div className="text-8xl mb-2 drop-shadow-[0_0_30px_rgba(250,204,21,0.8)]">🏆</div>
          <div className="text-5xl font-black bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(250,204,21,0.5)]">
            VITÓRIA!
          </div>
          <p className="text-sm font-bold text-yellow-200/80 mt-2 uppercase tracking-widest">
            Você venceu a IA
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}