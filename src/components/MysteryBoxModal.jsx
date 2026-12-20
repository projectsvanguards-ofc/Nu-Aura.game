import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { getAura, spendAura, addOwned, getOwned } from "../lib/auraStore";
import { SHOP_ITEMS } from "../lib/shopItems";

// Costs
const BOXES = [
  { id: "common", name: "Caixa Comum", price: 200, emoji: "📦", color: "from-slate-600 to-slate-500", desc: "Chance de ganhar itens comuns e raros" },
  { id: "rare", name: "Caixa Rara", price: 500, emoji: "💜", color: "from-violet-700 to-purple-600", desc: "Alta chance de itens raros e épicos" },
  { id: "legendary", name: "Caixa Lendária", price: 1500, emoji: "🌟", color: "from-yellow-600 to-amber-500", desc: "Garante item épico ou lendário!" },
];

const RARITY_POOLS = {
  common:    { common: 0.6, rare: 0.3, epic: 0.08, legendary: 0.02 },
  rare:      { common: 0.2, rare: 0.45, epic: 0.25, legendary: 0.10 },
  legendary: { common: 0, rare: 0.1, epic: 0.55, legendary: 0.35 },
};

const RARITY_LABELS = {
  common: { label: "Comum", color: "text-slate-400" },
  rare: { label: "Raro", color: "text-blue-400" },
  epic: { label: "Épico", color: "text-purple-400" },
  legendary: { label: "Lendário", color: "text-yellow-400" },
};

function rollItem(boxId) {
  const pool = RARITY_POOLS[boxId];
  const rand = Math.random();
  let cum = 0;
  let rarity = "common";
  for (const [r, w] of Object.entries(pool)) {
    cum += w;
    if (rand <= cum) { rarity = r; break; }
  }
  // Filter items by rarity (map shop items by their position)
  const all = SHOP_ITEMS || [];
  // Assign rarities based on price tiers
  const byRarity = {
    common: all.filter((i) => i.price < 300),
    rare: all.filter((i) => i.price >= 300 && i.price < 600),
    epic: all.filter((i) => i.price >= 600 && i.price < 1000),
    legendary: all.filter((i) => i.price >= 1000),
  };
  const pool2 = byRarity[rarity].length > 0 ? byRarity[rarity] : all;
  const item = pool2[Math.floor(Math.random() * pool2.length)];
  return { item, rarity };
}

export default function MysteryBoxModal({ onClose, onAuraChange }) {
  const [phase, setPhase] = useState("select"); // select | opening | result
  const [selectedBox, setSelectedBox] = useState(null);
  const [result, setResult] = useState(null);
  const [aura, setAura] = useState(getAura);

  const openBox = (box) => {
    if (getAura() < box.price) return;
    spendAura(box.price);
    setAura(getAura());
    setSelectedBox(box);
    setPhase("opening");
    setTimeout(() => {
      const { item, rarity } = rollItem(box.id);
      setResult({ item, rarity });
      if (item) addOwned(item.id);
      setPhase("result");
      onAuraChange(getAura());
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card border border-border rounded-3xl p-6 w-full max-w-sm relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-4">
          <h2 className="text-xl font-black">🎁 Caixa Misteriosa</h2>
          <p className="text-xs text-muted-foreground">Sua Aura: {aura.toLocaleString("pt-BR")} ✨</p>
        </div>

        {phase === "select" && (
          <div className="space-y-3">
            {BOXES.map((box) => {
              const canAfford = aura >= box.price;
              return (
                <button key={box.id} onClick={() => canAfford && openBox(box)} disabled={!canAfford}
                  className={`w-full rounded-2xl p-4 flex items-center gap-4 text-left border transition-all
                    ${canAfford ? "bg-gradient-to-r " + box.color + " border-white/10 hover:scale-[1.02]" : "bg-secondary border-border opacity-50 cursor-not-allowed"}`}>
                  <span className="text-3xl">{box.emoji}</span>
                  <div className="flex-1">
                    <p className="font-black">{box.name}</p>
                    <p className="text-xs opacity-80">{box.desc}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-yellow-300">{box.price.toLocaleString("pt-BR")}</p>
                    <p className="text-[10px] opacity-70">Aura</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {phase === "opening" && (
          <div className="text-center py-8">
            <motion.div
              animate={{ rotate: [0, 10, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="text-7xl mb-4"
            >
              {selectedBox?.emoji}
            </motion.div>
            <p className="font-bold text-muted-foreground">Abrindo caixa...</p>
          </div>
        )}

        {phase === "result" && result && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-4">
            <div className="text-6xl mb-3">{result.item?.emoji || "❓"}</div>
            <p className={`text-sm font-black uppercase tracking-widest mb-1 ${RARITY_LABELS[result.rarity]?.color}`}>
              {RARITY_LABELS[result.rarity]?.label}!
            </p>
            <p className="font-black text-xl mb-1">{result.item?.name || "Item Misterioso"}</p>
            <p className="text-xs text-muted-foreground mb-6">{result.item?.desc || ""}</p>
            <div className="flex gap-3">
              <button onClick={() => setPhase("select")} className="flex-1 py-3 rounded-xl bg-secondary font-bold text-sm">Abrir Outra</button>
              <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm">Fechar</button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}