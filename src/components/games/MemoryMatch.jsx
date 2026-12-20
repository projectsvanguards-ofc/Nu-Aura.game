import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Brain } from "lucide-react";

const EMOJI_SETS = [
  ["🐉","👑","🔥","⚡","🌙","💎","🗿","🧠"],
  ["🍕","🍔","🌮","🍣","🍜","🍩","🍦","🥑"],
  ["🚀","✈️","🚁","🛸","🚂","🚤","🏎️","🛺"],
];

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

export default function MemoryMatch({ onComplete, onBack }) {
  const [emojis] = useState(() => {
    const set = EMOJI_SETS[Math.floor(Math.random() * EMOJI_SETS.length)];
    return shuffle([...set, ...set]);
  });
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);

  const handleFlip = (idx) => {
    if (locked || flipped.includes(idx) || matched.includes(idx)) return;
    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = newFlipped;
      if (emojis[a] === emojis[b]) {
        const newMatched = [...matched, a, b];
        setMatched(newMatched);
        setFlipped([]);
        setLocked(false);
        if (newMatched.length === emojis.length) setDone(true);
      } else {
        setTimeout(() => { setFlipped([]); setLocked(false); }, 900);
      }
    }
  };

  const aura = done ? (moves <= 10 ? 500 : moves <= 14 ? 350 : moves <= 18 ? 200 : 100) : 0;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-5xl mb-4">🧠</div>
        <h2 className="text-3xl font-black mb-1">{moves <= 10 ? "Memória Sigma!" : moves <= 14 ? "Muito bom!" : "Completou!"}</h2>
        <p className="text-muted-foreground mb-2">{moves} tentativas</p>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  const isVisible = (idx) => flipped.includes(idx) || matched.includes(idx);

  return (
    <div className="max-w-sm mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>
      <div className="text-center mb-6">
        <Brain className="w-8 h-8 text-primary mx-auto mb-1" />
        <h2 className="text-2xl font-black">Memória de Emojis</h2>
        <p className="text-xs text-muted-foreground mt-1">{moves} tentativas • {matched.length / 2}/{emojis.length / 2} pares</p>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {emojis.map((emoji, idx) => {
          const visible = isVisible(idx);
          const isMatched = matched.includes(idx);
          return (
            <motion.button
              key={idx}
              onClick={() => handleFlip(idx)}
              whileTap={!visible ? { scale: 0.9 } : {}}
              className={`aspect-square rounded-xl text-2xl flex items-center justify-center border transition-all select-none ${
                isMatched
                  ? "bg-primary/20 border-primary/40"
                  : visible
                  ? "bg-card border-primary/60"
                  : "bg-secondary border-border hover:border-primary/40 cursor-pointer"
              }`}
            >
              <motion.span
                initial={false}
                animate={{ rotateY: visible ? 0 : 180, opacity: visible ? 1 : 0 }}
                transition={{ duration: 0.2 }}
              >
                {visible ? emoji : ""}
              </motion.span>
              {!visible && <span className="text-muted-foreground text-lg">?</span>}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}