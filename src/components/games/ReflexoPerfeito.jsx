import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const TOTAL_ROUNDS = 5;
const BAR_WIDTH = 300;
const ZONE_WIDTH = 40;
const ZONE_CENTER = BAR_WIDTH / 2;

export default function ReflexoPerfeito({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [pos, setPos] = useState(0);
  const [direction, setDirection] = useState(1);
  const [round, setRound] = useState(1);
  const [hits, setHits] = useState(0);
  const [flash, setFlash] = useState(null); // "hit" | "miss"
  const rafRef = useRef(null);
  const posRef = useRef(0);
  const dirRef = useRef(1);
  const speedRef = useRef(2.5);

  const startRound = (r) => {
    speedRef.current = 2.5 + r * 0.4;
    posRef.current = 0;
    dirRef.current = 1;
    setPos(0);
    setFlash(null);
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    const animate = () => {
      posRef.current += dirRef.current * speedRef.current;
      if (posRef.current >= BAR_WIDTH - 20 || posRef.current <= 0) dirRef.current *= -1;
      setPos(posRef.current);
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase]);

  const handleClick = () => {
    if (phase !== "playing") return;
    cancelAnimationFrame(rafRef.current);
    const dist = Math.abs(posRef.current - ZONE_CENTER);
    const isHit = dist <= ZONE_WIDTH / 2;
    const newHits = isHit ? hits + 1 : hits;
    setHits(newHits);
    setFlash(isHit ? "hit" : "miss");
    setPhase("feedback");
    setTimeout(() => {
      if (round >= TOTAL_ROUNDS) {
        setPhase("done");
      } else {
        setRound((r) => r + 1);
        startRound(round + 1);
      }
    }, 700);
  };

  const calcAura = () => {
    if (hits >= 5) return 700;
    if (hits >= 4) return 450;
    if (hits >= 3) return 250;
    if (hits >= 2) return 120;
    if (hits >= 1) return 50;
    return 10;
  };

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">🎯</div>
      <h2 className="text-2xl font-black mb-1">Reflexo Perfeito</h2>
      <p className="text-muted-foreground text-sm mb-6">Clique quando a barra passar pela zona verde!</p>
      <button onClick={() => startRound(1)} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">🎯</div>
      <h2 className="text-2xl font-black mb-1">{hits >= 4 ? "REFLEXO INSANO! ⚡" : hits >= 2 ? "Bom! 💪" : "Precisa treinar... 🗿"}</h2>
      <p className="text-muted-foreground mb-1">{hits}/{TOTAL_ROUNDS} acertos</p>
      <p className="text-primary text-2xl font-bold mb-6">+{calcAura()} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <p className="text-xs text-primary font-bold mb-2">Round {round}/{TOTAL_ROUNDS} — {hits} acertos</p>
      <div className="text-sm font-bold mb-8 h-6">
        {flash === "hit" && <span className="text-green-400">✅ ACERTOU!</span>}
        {flash === "miss" && <span className="text-destructive">❌ Errou!</span>}
        {!flash && <span className="text-muted-foreground">Clique no momento certo!</span>}
      </div>

      {/* Bar */}
      <div className="relative mx-auto rounded-full overflow-hidden bg-secondary" style={{ width: BAR_WIDTH, height: 28 }}>
        {/* Zone */}
        <div className="absolute top-0 bottom-0 bg-green-500/40 rounded" style={{ left: ZONE_CENTER - ZONE_WIDTH / 2, width: ZONE_WIDTH }} />
        {/* Cursor */}
        <motion.div className="absolute top-1 bottom-1 w-4 rounded-full bg-primary shadow-lg" style={{ left: pos - 8 }} />
      </div>

      <button onClick={handleClick} className="mt-10 px-14 py-5 rounded-2xl bg-primary text-primary-foreground font-black text-xl active:scale-95 transition-transform select-none">
        CLIQUE!
      </button>
    </div>
  );
}