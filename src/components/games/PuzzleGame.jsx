import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Puzzle } from "lucide-react";

const PUZZLES = [
  { emoji: "🐶", pieces: ["🐶", "🦴", "🏠", "🎾"], answer: 0, question: "Qual é o cachorro?" },
  { emoji: "🍕", pieces: ["🍔", "🍕", "🌮", "🍣"], answer: 1, question: "Qual é a pizza?" },
  { emoji: "🚀", pieces: ["✈️", "🚁", "🚀", "🛸"], answer: 2, question: "Qual é o foguete?" },
  { emoji: "👾", pieces: ["😀", "🤖", "👽", "👾"], answer: 3, question: "Qual é o alien game?" },
  { emoji: "🦁", pieces: ["🐯", "🦁", "🐻", "🐼"], answer: 1, question: "Qual é o leão?" },
  { emoji: "💎", pieces: ["💎", "💰", "🏆", "⭐"], answer: 0, question: "Qual é o diamante?" },
  { emoji: "🌈", pieces: ["⛅", "🌧️", "🌈", "☀️"], answer: 2, question: "Qual é o arco-íris?" },
  { emoji: "🎸", pieces: ["🥁", "🎹", "🎺", "🎸"], answer: 3, question: "Qual é a guitarra?" },
];

// Sliding puzzle (3x3 with one blank)
function SlidingPuzzle({ onComplete, onBack }) {
  const SIZE = 3;
  const TILES = Array.from({ length: SIZE * SIZE - 1 }, (_, i) => i + 1);
  const EMOJIS = ["1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣"];

  const shuffle = (arr) => {
    const a = [...arr, 0];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const [tiles, setTiles] = useState(() => shuffle(TILES));
  const [moves, setMoves] = useState(0);
  const [done, setDone] = useState(false);

  const isSolved = (t) => t.every((v, i) => v === (i === t.length - 1 ? 0 : i + 1));

  const move = (idx) => {
    if (done) return;
    const blank = tiles.indexOf(0);
    const row = Math.floor(idx / SIZE), col = idx % SIZE;
    const bRow = Math.floor(blank / SIZE), bCol = blank % SIZE;
    const adjacent =
      (Math.abs(row - bRow) === 1 && col === bCol) ||
      (Math.abs(col - bCol) === 1 && row === bRow);
    if (!adjacent) return;
    const next = [...tiles];
    [next[idx], next[blank]] = [next[blank], next[idx]];
    setTiles(next);
    setMoves((m) => m + 1);
    if (isSolved(next)) setDone(true);
  };

  const aura = done ? (moves <= 15 ? 400 : moves <= 25 ? 250 : moves <= 40 ? 150 : 80) : 0;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-5xl mb-4">🧩</div>
        <h2 className="text-3xl font-black mb-1">Resolvido!</h2>
        <p className="text-muted-foreground mb-2">{moves} movimentos</p>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-8 text-center">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>
      <h2 className="text-2xl font-black mb-1">Quebra-Cabeça</h2>
      <p className="text-muted-foreground text-sm mb-2">Ordene os números de 1 a 8</p>
      <p className="text-xs text-primary mb-6">{moves} movimentos</p>

      <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
        {tiles.map((val, idx) => (
          <motion.button
            key={idx}
            whileTap={val !== 0 ? { scale: 0.92 } : {}}
            onClick={() => move(idx)}
            className={`h-20 w-full rounded-xl text-2xl font-black transition-all select-none ${
              val === 0
                ? "bg-secondary/30 border border-dashed border-border cursor-default"
                : "bg-card border border-border hover:border-primary/50 cursor-pointer"
            }`}
          >
            {val !== 0 ? EMOJIS[val - 1] : ""}
          </motion.button>
        ))}
      </div>

      <button
        onClick={() => { setTiles(shuffle(TILES)); setMoves(0); setDone(false); }}
        className="mt-6 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        🔀 Embaralhar de novo
      </button>
    </div>
  );
}

export default SlidingPuzzle;