import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Dice3 } from "lucide-react";

const SYMBOLS = ["🗿", "💀", "🔥", "👑", "✨", "🧠", "💪", "😤"];

const getRandomSymbol = () => SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];

export default function EmojiSlots({ onComplete, onBack }) {
  const [reels, setReels] = useState(["❓", "❓", "❓"]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [totalAura, setTotalAura] = useState(0);
  const [spinsLeft, setSpinsLeft] = useState(5);

  const spin = () => {
    if (spinning || spinsLeft <= 0) return;
    setSpinning(true);
    setResult(null);
    setSpinsLeft((prev) => prev - 1);

    // Animate through random symbols
    let count = 0;
    const interval = setInterval(() => {
      setReels([getRandomSymbol(), getRandomSymbol(), getRandomSymbol()]);
      count++;
      if (count > 15) {
        clearInterval(interval);
        const final = [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()];
        setReels(final);
        setSpinning(false);

        // Calculate reward
        let aura = 0;
        if (final[0] === final[1] && final[1] === final[2]) {
          aura = 1000; // Jackpot!
        } else if (final[0] === final[1] || final[1] === final[2] || final[0] === final[2]) {
          aura = 150; // Two match
        } else {
          aura = 0;
        }
        setResult(aura);
        setTotalAura((prev) => prev + aura);
      }
    }, 80);
  };

  const isFinished = spinsLeft <= 0 && !spinning && result !== null;

  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12 px-4"
      >
        <div className="text-6xl mb-4">
          {totalAura >= 1000 ? "👑" : totalAura > 0 ? "✨" : "💀"}
        </div>
        <h2 className="text-3xl font-black mb-2">
          {totalAura >= 1000 ? "JACKPOT KING!" : totalAura > 0 ? "Sortudo!" : "Sem sorte..."}
        </h2>
        <p className="text-primary text-2xl font-bold mb-6">+{totalAura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(totalAura)} className="bg-primary hover:bg-primary/90">
            Coletar Aura
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="text-center py-8 px-4">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Voltar</span>
      </button>

      <Dice3 className="w-8 h-8 text-primary mx-auto mb-2" />
      <h2 className="text-2xl font-black mb-1">Emoji Slots</h2>
      <p className="text-muted-foreground text-sm mb-8">
        {spinsLeft} giros restantes • +{totalAura} aura acumulado
      </p>

      {/* Slot Machine */}
      <div className="bg-card border border-border rounded-2xl p-8 max-w-sm mx-auto mb-6">
        <div className="flex items-center justify-center gap-4 mb-6">
          {reels.map((symbol, i) => (
            <motion.div
              key={i}
              animate={spinning ? { y: [0, -10, 0, 10, 0] } : {}}
              transition={spinning ? { repeat: Infinity, duration: 0.2, delay: i * 0.05 } : {}}
              className="w-20 h-20 md:w-24 md:h-24 bg-secondary rounded-xl flex items-center justify-center border border-border"
            >
              <span className="text-4xl md:text-5xl">{symbol}</span>
            </motion.div>
          ))}
        </div>

        <AnimatePresence>
          {result !== null && !spinning && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`text-center mb-4 font-bold text-lg ${
                result >= 1000
                  ? "text-yellow-400"
                  : result > 0
                  ? "text-green-400"
                  : "text-muted-foreground"
              }`}
            >
              {result >= 1000
                ? "🎰 JACKPOT! +1000 AURA! 🎰"
                : result > 0
                ? `✨ Match! +${result} aura`
                : "💀 Sem match..."}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={spin}
          disabled={spinning || spinsLeft <= 0}
          className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {spinning ? "Girando..." : "🎰 GIRAR"}
        </motion.button>
      </div>
    </div>
  );
}