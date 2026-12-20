import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export default function DuelClickSpeed({ onComplete }) {
  const [phase, setPhase] = useState("ready"); // ready | playing | done
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const intervalRef = useRef(null);
  const emojis = ["💀", "🗿", "🔥", "✨", "😤", "💪", "⚡", "👑"];

  useEffect(() => {
    if (phase === "playing" && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { clearInterval(intervalRef.current); setPhase("done"); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === "done") {
      setTimeout(() => onComplete(clicks), 1000);
    }
  }, [phase]);

  if (phase === "ready") {
    return (
      <div className="text-center px-4">
        <p className="text-muted-foreground text-sm mb-6">Clique o máximo que conseguir em 10 segundos!</p>
        <button onClick={() => setPhase("playing")}
          className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">
          ▶ COMEÇAR
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="text-center px-4 py-8">
        <div className="text-5xl mb-3">⚡</div>
        <p className="text-2xl font-black">{clicks} cliques!</p>
        <p className="text-muted-foreground text-sm mt-1">Aguardando próximo jogador…</p>
      </div>
    );
  }

  return (
    <div className="text-center px-4">
      <div className="flex justify-between max-w-xs mx-auto mb-6 text-lg font-black">
        <span className="text-primary">{timeLeft}s</span>
        <span>{clicks} cliques</span>
      </div>
      <motion.button whileTap={{ scale: 0.92 }} onClick={() => setClicks((c) => c + 1)}
        className="relative w-48 h-48 rounded-full bg-gradient-to-br from-purple-600 to-violet-500 flex items-center justify-center mx-auto shadow-lg shadow-primary/30 select-none">
        <span className="text-6xl select-none">{emojis[clicks % emojis.length]}</span>
        <motion.div key={clicks} initial={{ scale: 1, opacity: 0.5 }} animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.4 }} className="absolute inset-0 rounded-full border-2 border-primary pointer-events-none" />
      </motion.button>
    </div>
  );
}