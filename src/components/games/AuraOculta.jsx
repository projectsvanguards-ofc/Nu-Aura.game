import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const GRID = 8;
const TIME = 5;
const EMOJIS = ["🔷", "🔶", "🟥", "🟩", "⭐", "🌙", "🔺", "🔻"];

function generateGrid() {
  const base = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  const oddEmoji = EMOJIS.filter((e) => e !== base)[Math.floor(Math.random() * (EMOJIS.length - 1))];
  const oddIndex = Math.floor(Math.random() * GRID * GRID);
  const cells = Array.from({ length: GRID * GRID }, (_, i) => ({ id: i, emoji: i === oddIndex ? oddEmoji : base }));
  return { cells, oddIndex };
}

export default function AuraOculta({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [grid, setGrid] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TIME);
  const [result, setResult] = useState(null); // "hit" | "miss"
  const [round, setRound] = useState(1);
  const [score, setScore] = useState(0);
  const MAX_ROUNDS = 5;
  const intervalRef = useRef(null);

  const startRound = () => {
    const g = generateGrid();
    setGrid(g);
    setTimeLeft(TIME);
    setResult(null);
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          setResult("miss");
          setPhase("feedback");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase]);

  const handleClick = (id) => {
    if (phase !== "playing") return;
    clearInterval(intervalRef.current);
    const isCorrect = id === grid.oddIndex;
    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);
    setResult(isCorrect ? "hit" : "miss");
    setPhase("feedback");
    setTimeout(() => {
      if (round >= MAX_ROUNDS) setPhase("done");
      else { setRound((r) => r + 1); startRound(); }
    }, 900);
  };

  const calcAura = () => {
    if (score >= 5) return 700;
    if (score >= 4) return 450;
    if (score >= 3) return 250;
    if (score >= 2) return 100;
    return 30;
  };

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">🔍</div>
      <h2 className="text-2xl font-black mb-1">Aura Oculta</h2>
      <p className="text-muted-foreground text-sm mb-6">Encontre o emoji diferente em 5 segundos!</p>
      <button onClick={startRound} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">🔍</div>
      <h2 className="text-2xl font-black mb-1">{score >= 4 ? "Olhos de Águia! 🦅" : score >= 2 ? "Nada mal! 👀" : "Precisa treinar! 🗿"}</h2>
      <p className="text-muted-foreground mb-1">{score}/{MAX_ROUNDS} acertos</p>
      <p className="text-primary text-2xl font-bold mb-6">+{calcAura()} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  return (
    <div className="px-4 py-4 max-w-sm mx-auto">
      <div className="flex justify-between font-black mb-3">
        <span className="text-primary">⏱ {timeLeft}s</span>
        <span>Round {round}/{MAX_ROUNDS} — {score} ✅</span>
      </div>
      {result && (
        <p className={`text-center font-bold mb-2 text-sm ${result === "hit" ? "text-green-400" : "text-destructive"}`}>
          {result === "hit" ? "✅ ENCONTROU!" : "❌ Não achou a tempo!"}
        </p>
      )}
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}>
        {grid?.cells.map((cell) => (
          <button key={cell.id} onClick={() => handleClick(cell.id)}
            className="aspect-square flex items-center justify-center rounded text-base hover:scale-110 transition-transform">
            {cell.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}