import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const WORD_LISTS = [
  "fogo", "aura", "sigma", "poder", "lenda", "raio", "dragão", "mestre",
  "rápido", "forte", "ninja", "troféu", "vitória", "coragem", "brilho",
  "astro", "robô", "fênix", "titan", "épico", "caos", "glória", "espírito"
];

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

export default function TypingRush({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [words, setWords] = useState([]);
  const [current, setCurrent] = useState(0);
  const [input, setInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(false);
  const inputRef = useRef(null);
  const intervalRef = useRef(null);

  const start = () => {
    const w = shuffle(WORD_LISTS).slice(0, 20);
    setWords(w);
    setCurrent(0);
    setInput("");
    setCorrect(0);
    setTimeLeft(30);
    setPhase("playing");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  useEffect(() => {
    if (phase === "playing") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) { clearInterval(intervalRef.current); setPhase("done"); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase]);

  const handleChange = (e) => {
    const val = e.target.value;
    // Strip trailing space/enter attempts
    const typed = val.replace(/[\s\n]/g, "");
    setInput(typed);
    setWrong(false);
    if (typed === words[current]) {
      setCorrect((c) => c + 1);
      setCurrent((c) => c + 1);
      setInput("");
      if (current + 1 >= words.length) setPhase("done");
    }
  };

  const calcAura = () => {
    if (correct >= 18) return 700;
    if (correct >= 14) return 450;
    if (correct >= 10) return 280;
    if (correct >= 6) return 150;
    if (correct >= 3) return 70;
    return 20;
  };

  const getMessage = () => {
    if (correct >= 18) return "VELOCIDADE ABSURDA! ⚡";
    if (correct >= 14) return "Digitador Pro! 🔥";
    if (correct >= 10) return "Muito bom! 💪";
    if (correct >= 6) return "Nada mal! ✨";
    return "Precisa treinar mais... 🗿";
  };

  if (phase === "start") {
    return (
      <div className="text-center px-4 py-6 max-w-sm mx-auto">
        <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
        </button>
        <div className="text-4xl mb-2">⌨️</div>
        <h2 className="text-2xl font-black mb-1">Digitação Relâmpago</h2>
        <p className="text-muted-foreground text-sm mb-6">Digite as palavras em 30 segundos. Pressione espaço para confirmar!</p>
        <button onClick={start} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="text-center px-4 py-6 max-w-sm mx-auto">
        <div className="text-5xl mb-3">⌨️</div>
        <h2 className="text-2xl font-black mb-1">{getMessage()}</h2>
        <p className="text-muted-foreground mb-1">{correct} palavras corretas</p>
        <p className="text-primary text-2xl font-bold mb-6">+{calcAura()} AURA</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
          <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
        </div>
      </motion.div>
    );
  }

  const word = words[current];
  const isCorrectSoFar = word?.startsWith(input);

  return (
    <div className="px-4 py-6 max-w-sm mx-auto">
      {/* Timer & score */}
      <div className="flex justify-between font-black text-lg mb-6">
        <span className={timeLeft <= 10 ? "text-destructive" : "text-primary"}>{timeLeft}s</span>
        <span>{correct} certas</span>
      </div>

      {/* Word display */}
      <div className="bg-card border border-border rounded-2xl p-8 text-center mb-4">
        <p className="text-3xl font-black tracking-wider">{word}</p>
      </div>

      {/* Upcoming words */}
      <div className="flex gap-2 justify-center mb-4 flex-wrap">
        {words.slice(current + 1, current + 4).map((w, i) => (
          <span key={i} className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">{w}</span>
        ))}
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        value={input}
        onChange={handleChange}
        placeholder="Digite aqui..."
        className={`w-full text-center text-xl font-bold bg-card border-2 rounded-2xl px-4 py-3 outline-none transition-colors ${
          wrong ? "border-destructive text-destructive" :
          input && isCorrectSoFar ? "border-green-500" : "border-border"
        }`}
      />
      {wrong && <p className="text-destructive text-xs text-center mt-2 font-bold">Errou! Tente de novo</p>}
    </div>
  );
}