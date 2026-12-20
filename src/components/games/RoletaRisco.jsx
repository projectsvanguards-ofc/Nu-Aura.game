import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

function generateChests() {
  const rewards = [
    { type: "aura", value: 50, emoji: "💰", label: "+50 Aura" },
    { type: "aura", value: 100, emoji: "💎", label: "+100 Aura" },
    { type: "bomb", value: 0, emoji: "💣", label: "BOMBA!" },
  ];
  return rewards.sort(() => Math.random() - 0.5).map((r, i) => ({ ...r, id: i, open: false }));
}

export default function RoletaRisco({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [chests, setChests] = useState(generateChests);
  const [accumulated, setAccumulated] = useState(0);
  const [openedCount, setOpenedCount] = useState(0);
  const [lastOpen, setLastOpen] = useState(null);
  const [exploded, setExploded] = useState(false);

  const reset = () => {
    setChests(generateChests());
    setAccumulated(0);
    setOpenedCount(0);
    setLastOpen(null);
    setExploded(false);
    setPhase("playing");
  };

  const openChest = (chest) => {
    if (chest.open) return;
    const newChests = chests.map((c) => c.id === chest.id ? { ...c, open: true } : c);
    setChests(newChests);
    setLastOpen(chest);
    setOpenedCount((n) => n + 1);

    if (chest.type === "bomb") {
      setExploded(true);
      setPhase("done");
    } else {
      const newAcc = accumulated + chest.value;
      setAccumulated(newAcc);
      if (openedCount + 1 >= 2) {
        // opened 2 non-bombs, last one must be collected
        setPhase("done");
      }
    }
  };

  const cashOut = () => setPhase("done");

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">🎲</div>
      <h2 className="text-2xl font-black mb-1">Roleta do Risco</h2>
      <p className="text-muted-foreground text-sm mb-2">Abra baús e acumule Aura. Mas cuidado com a 💣!</p>
      <p className="text-xs text-muted-foreground mb-6">2 baús têm Aura. 1 tem Bomba (perde tudo).</p>
      <button onClick={reset} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">{exploded ? "💥" : "💰"}</div>
      <h2 className="text-2xl font-black mb-1">{exploded ? "BOOM! Perdeu tudo!" : "Sacou na hora certa! 🎉"}</h2>
      <p className="text-primary text-2xl font-bold mb-6">+{exploded ? 0 : accumulated} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(exploded ? 0 : accumulated)} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="bg-primary/10 rounded-xl px-4 py-2 inline-block mb-6">
        <span className="text-primary font-black">✨ {accumulated} Aura acumulada</span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {chests.map((chest) => (
          <motion.button key={chest.id} whileTap={{ scale: 0.9 }}
            onClick={() => !chest.open && openChest(chest)}
            className={`rounded-2xl border p-6 flex flex-col items-center gap-2 transition-all ${chest.open ? "border-border bg-secondary opacity-80" : "border-primary/40 bg-card hover:border-primary"}`}
          >
            <span className="text-4xl">{chest.open ? chest.emoji : "📦"}</span>
            <span className="text-xs font-bold">{chest.open ? chest.label : "Abrir"}</span>
          </motion.button>
        ))}
      </div>

      {accumulated > 0 && !exploded && (
        <button onClick={cashOut} className="w-full py-3 rounded-2xl bg-green-600 text-white font-black text-lg hover:bg-green-500 transition-colors">
          💰 SACAR {accumulated} AURA
        </button>
      )}
    </div>
  );
}