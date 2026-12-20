import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Zap } from "lucide-react";

export default function ReactionTime({ onComplete, onBack }) {
  const [phase, setPhase] = useState("ready"); // ready, waiting, go, result, done
  const [reactionTime, setReactionTime] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [tooEarly, setTooEarly] = useState(false);
  const timeoutRef = useRef(null);
  const startRef = useRef(null);
  const MAX_ROUNDS = 5;

  const startRound = () => {
    setTooEarly(false);
    setPhase("waiting");
    const delay = 1500 + Math.random() * 3000;
    timeoutRef.current = setTimeout(() => {
      setPhase("go");
      startRef.current = Date.now();
    }, delay);
  };

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const handleClick = () => {
    if (phase === "ready" || phase === "result") { startRound(); return; }
    if (phase === "waiting") {
      clearTimeout(timeoutRef.current);
      setTooEarly(true);
      setPhase("ready");
      return;
    }
    if (phase === "go") {
      const ms = Date.now() - startRef.current;
      setReactionTime(ms);
      const newAttempts = [...attempts, ms];
      setAttempts(newAttempts);
      if (newAttempts.length >= MAX_ROUNDS) {
        setPhase("done");
      } else {
        setPhase("result");
      }
    }
  };

  const avg = attempts.length ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length) : 0;

  const calcAura = (avgMs) => {
    if (avgMs < 200) return 600;
    if (avgMs < 250) return 400;
    if (avgMs < 300) return 250;
    if (avgMs < 400) return 150;
    if (avgMs < 500) return 80;
    return 30;
  };

  const getMessage = (avgMs) => {
    if (avgMs < 200) return "REFLEXO SOBREHUMANO! ⚡";
    if (avgMs < 250) return "Velocidade absurda! 🔥";
    if (avgMs < 300) return "Muito bom! 💪";
    if (avgMs < 400) return "Nada mal! ✨";
    if (avgMs < 500) return "Pode melhorar... 🗿";
    return "Tá dormindo? 💀";
  };

  if (phase === "done") {
    const aura = calcAura(avg);
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-5xl mb-4">⚡</div>
        <h2 className="text-3xl font-black mb-1">{getMessage(avg)}</h2>
        <p className="text-muted-foreground mb-1">Média: {avg}ms</p>
        <div className="flex gap-2 justify-center mb-4">
          {attempts.map((ms, i) => (
            <span key={i} className="text-xs bg-card border border-border px-2 py-1 rounded-lg">{ms}ms</span>
          ))}
        </div>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="text-center py-8 px-4">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>
      <Zap className="w-10 h-10 text-primary mx-auto mb-2" />
      <h2 className="text-2xl font-black mb-1">Tempo de Reação</h2>
      <p className="text-muted-foreground text-sm mb-2">Clique quando ficar VERDE!</p>
      <p className="text-xs text-primary mb-8">Rodada {attempts.length + 1}/{MAX_ROUNDS}</p>

      <motion.button
        onClick={handleClick}
        whileTap={{ scale: 0.95 }}
        className={`w-56 h-56 md:w-72 md:h-72 rounded-full mx-auto flex flex-col items-center justify-center text-white font-black text-2xl transition-colors duration-200 shadow-2xl select-none ${
          phase === "go"
            ? "bg-green-500 shadow-green-500/40"
            : phase === "waiting"
            ? "bg-red-500 shadow-red-500/40"
            : "bg-card border-2 border-border text-foreground shadow-none"
        }`}
      >
        {phase === "ready" && (tooEarly ? <><span className="text-4xl">⚠️</span><span className="text-base mt-2 text-destructive">Cedo demais!</span><span className="text-sm font-medium text-muted-foreground mt-1">Clique para tentar</span></> : <><span className="text-4xl">🎯</span><span className="text-base mt-2">Clique para</span><span className="text-base">começar</span></>)}
        {phase === "waiting" && <><span className="text-4xl">🔴</span><span className="text-base mt-2">Aguarde...</span></>}
        {phase === "go" && <><span className="text-5xl">🟢</span><span className="text-xl mt-2">AGORA!</span></>}
        {phase === "result" && <><span className="text-4xl">✅</span><span className="text-lg mt-2">{reactionTime}ms</span><span className="text-sm font-medium mt-1">Clique para próxima</span></>}
      </motion.button>
    </div>
  );
}