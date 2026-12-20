import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MousePointer } from "lucide-react";

export default function ClickSpeed({ onComplete, onBack }) {
  const [phase, setPhase] = useState("ready"); // ready, playing, done
  const [clicks, setClicks] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const intervalRef = useRef(null);

  const emojis = ["💀", "🗿", "🔥", "✨", "😤", "💪", "🧠", "👑", "⚡"];

  useEffect(() => {
    if (phase === "playing" && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setPhase("done");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase, timeLeft]);

  const startGame = () => {
    setPhase("playing");
    setClicks(0);
    setTimeLeft(10);
  };

  const handleClick = () => {
    if (phase !== "playing") return;
    setClicks((prev) => prev + 1);
  };

  const calculateAura = () => {
    if (clicks >= 100) return 500;
    if (clicks >= 80) return 300;
    if (clicks >= 60) return 150;
    if (clicks >= 40) return 75;
    if (clicks >= 20) return 30;
    return 10;
  };

  const getMessage = () => {
    if (clicks >= 100) return "SPEED DEMON! 🔥";
    if (clicks >= 80) return "Sigma grindset! 💪";
    if (clicks >= 60) return "Tá voando! ⚡";
    if (clicks >= 40) return "Nada mal! ✨";
    if (clicks >= 20) return "Pode melhorar... 🗿";
    return "Tá dormindo? 💀";
  };

  if (phase === "done") {
    const aura = calculateAura();
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12 px-4"
      >
        <div className="text-5xl mb-4">{clicks >= 60 ? "⚡" : "🗿"}</div>
        <h2 className="text-3xl font-black mb-1">{getMessage()}</h2>
        <p className="text-muted-foreground mb-2">{clicks} cliques em 10 segundos</p>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura, { clicks })} className="bg-primary hover:bg-primary/90">
            Coletar Aura
          </Button>
        </div>
      </motion.div>
    );
  }

  if (phase === "ready") {
    return (
      <div className="text-center py-12 px-4">
        <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Voltar</span>
        </button>
        <MousePointer className="w-12 h-12 text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-black mb-2">Speed Click</h2>
        <p className="text-muted-foreground mb-6">
          Clique o máximo que conseguir em 10 segundos!
        </p>
        <Button onClick={startGame} size="lg" className="bg-primary hover:bg-primary/90 text-lg px-8">
          COMEÇAR
        </Button>
      </div>
    );
  }

  return (
    <div className="text-center py-8 px-4">
      <div className="flex items-center justify-between max-w-sm mx-auto mb-6">
        <span className="text-2xl font-black text-primary">{timeLeft}s</span>
        <span className="text-2xl font-black">{clicks} cliques</span>
      </div>

      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={handleClick}
        className="relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-purple-600 to-violet-500 mx-auto flex items-center justify-center shadow-lg shadow-primary/30 active:shadow-primary/50 select-none"
      >
        <span className="text-6xl select-none">
          {emojis[clicks % emojis.length]}
        </span>
        <motion.div
          key={clicks}
          initial={{ scale: 1, opacity: 0.5 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 rounded-full border-2 border-primary"
        />
      </motion.button>

      <p className="text-muted-foreground mt-6 text-sm">CLIQUE! CLIQUE! CLIQUE!</p>
    </div>
  );
}