import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const CODE_LENGTH = 4;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const MAX_TRIES = 8;

function generateCode() {
  return Array.from({ length: CODE_LENGTH }, () => Math.floor(Math.random() * 10));
}

function getFeedback(guess, code) {
  return guess.map((d, i) => {
    if (d === code[i]) return "green";
    if (code.includes(d)) return "yellow";
    return "gray";
  });
}

export default function QuebraCofre({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [code, setCode] = useState([]);
  const [current, setCurrent] = useState([]);
  const [history, setHistory] = useState([]);
  const [tries, setTries] = useState(0);

  const start = () => {
    setCode(generateCode());
    setCurrent([]);
    setHistory([]);
    setTries(0);
    setPhase("playing");
  };

  const addDigit = (d) => {
    if (current.length < CODE_LENGTH) setCurrent((c) => [...c, d]);
  };

  const removeDigit = () => setCurrent((c) => c.slice(0, -1));

  const submit = () => {
    if (current.length < CODE_LENGTH) return;
    const fb = getFeedback(current, code);
    const newHistory = [...history, { guess: current, feedback: fb }];
    setHistory(newHistory);
    const newTries = tries + 1;
    setTries(newTries);
    const won = fb.every((f) => f === "green");
    if (won) { setPhase("won"); return; }
    if (newTries >= MAX_TRIES) { setPhase("lost"); return; }
    setCurrent([]);
  };

  const calcAura = (won, triesUsed) => {
    if (!won) return 20;
    if (triesUsed <= 2) return 800;
    if (triesUsed <= 4) return 500;
    if (triesUsed <= 6) return 300;
    return 150;
  };

  const aura = calcAura(phase === "won", tries);

  const COLOR_MAP = { green: "bg-green-500", yellow: "bg-yellow-500", gray: "bg-secondary" };
  const LABEL_MAP = { green: "🟢", yellow: "🟡", gray: "⬛" };

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>
      <div className="text-4xl mb-2">🔒</div>
      <h2 className="text-2xl font-black mb-1">Quebra-Cofre</h2>
      <p className="text-muted-foreground text-sm mb-2">Adivinhe a senha de 4 dígitos em 8 tentativas!</p>
      <p className="text-xs mb-1">🟢 = número certo, posição certa</p>
      <p className="text-xs mb-6">🟡 = número certo, posição errada</p>
      <button onClick={start} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "won" || phase === "lost") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">{phase === "won" ? "🔓" : "💀"}</div>
      <h2 className="text-2xl font-black mb-1">{phase === "won" ? `Cofre aberto em ${tries} tentativas!` : `A senha era: ${code.join("")}`}</h2>
      <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(aura)} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  const triesLeft = MAX_TRIES - tries;

  return (
    <div className="px-4 py-4 max-w-sm mx-auto">
      <div className="flex justify-between mb-4 font-bold text-sm">
        <span className="text-primary">🔒 Quebra-Cofre</span>
        <span>{triesLeft} tentativas restantes</span>
      </div>

      {/* History */}
      <div className="space-y-2 mb-4 max-h-52 overflow-y-auto">
        {history.map((h, i) => (
          <div key={i} className="flex gap-2 items-center">
            <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
            {h.guess.map((d, j) => (
              <div key={j} className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg ${COLOR_MAP[h.feedback[j]]}`}>{d}</div>
            ))}
            <span className="text-sm ml-1">{h.feedback.map((f) => LABEL_MAP[f]).join("")}</span>
          </div>
        ))}
      </div>

      {/* Current input */}
      <div className="flex gap-2 justify-center mb-4">
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <div key={i} className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center font-black text-xl transition-colors ${current[i] !== undefined ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
            {current[i] ?? ""}
          </div>
        ))}
      </div>

      {/* Digit pad */}
      <div className="grid grid-cols-5 gap-2 mb-3">
        {DIGITS.map((d) => (
          <button key={d} onClick={() => addDigit(d)} className="h-12 rounded-xl bg-secondary font-black text-lg hover:bg-primary hover:text-primary-foreground transition-colors">
            {d}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button onClick={removeDigit} className="flex-1 py-3 rounded-xl bg-secondary font-bold">⌫ Apagar</button>
        <button onClick={submit} disabled={current.length < CODE_LENGTH} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-black disabled:opacity-40">
          ✅ Tentar
        </button>
      </div>
    </div>
  );
}