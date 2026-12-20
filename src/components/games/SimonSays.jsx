import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const EMOJIS = ["🔥", "⚡", "💎", "👑", "🌟", "💀"];

function generateSequence(length) {
  return Array.from({ length }, () => EMOJIS[Math.floor(Math.random() * EMOJIS.length)]);
}

export default function SimonSays({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start"); // start | showing | input | fail | win
  const [sequence, setSequence] = useState([]);
  const [userInput, setUserInput] = useState([]);
  const [highlighted, setHighlighted] = useState(null);
  const [round, setRound] = useState(1);
  const MAX_ROUNDS = 7;

  const showSequence = async (seq) => {
    setPhase("showing");
    await new Promise((r) => setTimeout(r, 600));
    for (let i = 0; i < seq.length; i++) {
      setHighlighted(seq[i]);
      await new Promise((r) => setTimeout(r, 550));
      setHighlighted(null);
      await new Promise((r) => setTimeout(r, 250));
    }
    setPhase("input");
  };

  const startRound = (roundNum) => {
    const seq = generateSequence(roundNum + 1);
    setSequence(seq);
    setUserInput([]);
    showSequence(seq);
  };

  useEffect(() => {
    startRound(1);
  }, []);

  const handlePress = (emoji) => {
    if (phase !== "input") return;
    const newInput = [...userInput, emoji];
    const idx = newInput.length - 1;
    if (sequence[idx] !== emoji) {
      setPhase("fail");
      return;
    }
    if (newInput.length === sequence.length) {
      if (round >= MAX_ROUNDS) {
        setPhase("win");
      } else {
        setRound((r) => r + 1);
        setUserInput([]);
        setTimeout(() => startRound(round + 1), 800);
        setPhase("showing");
      }
    } else {
      setUserInput(newInput);
    }
  };

  const calcAura = () => {
    if (phase === "win") return 800;
    return Math.max(30, (round - 1) * 80);
  };

  return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>

      <div className="text-4xl mb-1">🧠</div>
      <h2 className="text-2xl font-black mb-1">Sequência Sigma</h2>
      <p className="text-muted-foreground text-sm mb-1">Repita a sequência de emojis!</p>
      <p className="text-xs text-primary mb-6">Round {round}/{MAX_ROUNDS}</p>

      {/* Status */}
      <AnimatePresence mode="wait">
        {phase === "showing" && (
          <motion.p key="showing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-sm font-bold text-yellow-400 mb-4">Memorize a sequência…</motion.p>
        )}
        {phase === "input" && (
          <motion.p key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-sm font-bold text-primary mb-4">Sua vez! ({userInput.length}/{sequence.length})</motion.p>
        )}
        {phase === "fail" && (
          <motion.div key="fail" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="py-8">
            <div className="text-5xl mb-3">💀</div>
            <p className="text-2xl font-black mb-2">Errou no round {round}!</p>
            <p className="text-primary text-xl font-bold mb-6">+{calcAura()} AURA</p>
            <div className="flex gap-3 justify-center">
              <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
              <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
            </div>
          </motion.div>
        )}
        {phase === "win" && (
          <motion.div key="win" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="py-8">
            <div className="text-5xl mb-3">🏆</div>
            <p className="text-2xl font-black mb-2">PERFEITO! Completou tudo!</p>
            <p className="text-primary text-xl font-bold mb-6">+800 AURA</p>
            <button onClick={() => onComplete(800)} className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold">Coletar</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Emoji grid */}
      {(phase === "showing" || phase === "input") && (
        <div className="grid grid-cols-3 gap-3 mt-4">
          {EMOJIS.map((emoji) => (
            <motion.button
              key={emoji}
              whileTap={{ scale: 0.9 }}
              onClick={() => handlePress(emoji)}
              animate={highlighted === emoji ? { scale: 1.2, backgroundColor: "hsl(270 100% 60% / 0.3)" } : { scale: 1 }}
              className="rounded-2xl border border-border bg-card text-4xl py-5 transition-all"
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      )}

      {/* Sequence dots */}
      {(phase === "showing" || phase === "input") && (
        <div className="flex gap-2 justify-center mt-5">
          {sequence.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i < userInput.length ? "bg-primary" : "bg-secondary"}`} />
          ))}
        </div>
      )}
    </div>
  );
}