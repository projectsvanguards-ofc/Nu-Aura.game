import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { SHOP_ITEMS } from "../lib/shopItems";
import { getOwned, addOwned, equip, getEquipped } from "../lib/auraStore";

const BOXES = [
  {
    id: "box_common",
    name: "Caixa Comum",
    emoji: "📦",
    price: 1000,
    description: "Itens comuns com chance de surpresa",
    color: "from-slate-500 to-slate-400",
    borderColor: "border-slate-500/40",
    bgColor: "bg-slate-500/10",
    pools: [
      { maxPrice: 500, weight: 65 },
      { maxPrice: 1000, weight: 25 },
      { maxPrice: 2000, weight: 10 },
    ],
  },
  {
    id: "box_rare",
    name: "Caixa Rara",
    emoji: "💜",
    price: 3000,
    description: "Itens raros garantidos e chance épica",
    color: "from-violet-600 to-purple-500",
    borderColor: "border-violet-500/40",
    bgColor: "bg-violet-500/10",
    pools: [
      { maxPrice: 1000, weight: 20 },
      { maxPrice: 2500, weight: 55 },
      { maxPrice: 5000, weight: 25 },
    ],
  },
  {
    id: "box_epic",
    name: "Caixa Épica",
    emoji: "🌟",
    price: 7000,
    description: "Apenas itens épicos e lendários",
    color: "from-yellow-500 to-amber-400",
    borderColor: "border-yellow-500/40",
    bgColor: "bg-yellow-500/10",
    pools: [
      { maxPrice: 2000, weight: 10 },
      { maxPrice: 3500, weight: 35 },
      { maxPrice: 9999, weight: 55 },
    ],
  },
];

function pickItem(box) {
  const roll = Math.random() * 100;
  let cumulative = 0;
  let selectedPool = box.pools[box.pools.length - 1];
  for (const pool of box.pools) {
    cumulative += pool.weight;
    if (roll < cumulative) { selectedPool = pool; break; }
  }
  const eligible = SHOP_ITEMS.filter((i) => i.price <= selectedPool.maxPrice);
  if (!eligible.length) return SHOP_ITEMS[0];
  return eligible[Math.floor(Math.random() * eligible.length)];
}

export default function MysteryBox({ aura, onBuy, onClose, wonItem, setWonItem }) {
  const [opening, setOpening] = useState(null); // box being opened
  const [owned, setOwned] = useState(getOwned());
  const [equipped, setEquipped] = useState(getEquipped());

  const handleOpen = (box) => {
    if (aura < box.price) return;
    const item = pickItem(box);
    setOpening(box);
    setTimeout(() => {
      const alreadyOwned = getOwned().includes(item.id);
      if (!alreadyOwned) {
        addOwned(item.id);
      }
      equip(item.slot, item.id);
      setOwned(getOwned());
      setEquipped(getEquipped());
      onBuy(box.price, item, alreadyOwned);
      setOpening(null);
      setWonItem(item);
    }, 1200);
  };

  if (wonItem) {
    const isTheme = wonItem.slot === "theme";
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-12 px-4 text-center"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
          >
            {isTheme ? (
              <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${wonItem.color} flex items-center justify-center text-4xl mx-auto mb-4`}>
                {wonItem.emoji}
              </div>
            ) : (
              <div className="text-8xl mb-4">{wonItem.emoji}</div>
            )}
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <p className="text-xs text-yellow-400 font-bold uppercase tracking-widest mb-1">Você ganhou!</p>
            <h2 className="text-3xl font-black mb-1">{wonItem.name}</h2>
            <p className="text-muted-foreground text-sm mb-1">{wonItem.description}</p>
            <p className="text-xs text-primary mb-6">
              {wonItem.slot === "avatar" ? "Avatar" : wonItem.slot === "title" ? "Título" : "Tema"} • ✨ {wonItem.price.toLocaleString("pt-BR")} aura
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setWonItem(null)}
                className="px-6 py-2.5 rounded-xl bg-secondary text-foreground text-sm font-bold"
              >
                Abrir outra
              </button>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold"
              >
                Voltar à loja
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="px-4 py-4 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black mb-1">Caixas Misteriosas</h2>
        <p className="text-muted-foreground text-sm">Abra e descubra um item aleatório</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {BOXES.map((box) => {
          const canAfford = aura >= box.price;
          const isOpening = opening?.id === box.id;
          return (
            <motion.div
              key={box.id}
              whileHover={{ y: -4 }}
              className={`relative overflow-hidden rounded-2xl border ${box.borderColor} ${box.bgColor} p-5 flex flex-col items-center text-center`}
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${box.color}`} />
              <motion.div
                animate={isOpening ? { rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.2, 1.2, 1.2, 1.2, 1] } : {}}
                transition={{ duration: 1 }}
                className="text-6xl mb-4 mt-2"
              >
                {isOpening ? "✨" : box.emoji}
              </motion.div>
              <h3 className="font-black text-lg mb-1">{box.name}</h3>
              <p className="text-xs text-muted-foreground mb-4">{box.description}</p>

              {/* Pool odds */}
              <div className="w-full mb-4 space-y-1">
                {box.pools.map((p, i) => {
                  const labels = ["Comum", "Raro", "Épico"];
                  const colors = ["bg-slate-400", "bg-violet-500", "bg-yellow-400"];
                  return (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${colors[i]}`} />
                        <span className="text-muted-foreground">{labels[i]}</span>
                      </div>
                      <span className="font-bold">{p.weight}%</span>
                    </div>
                  );
                })}
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOpen(box)}
                disabled={!canAfford || isOpening}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                  canAfford && !isOpening
                    ? `bg-gradient-to-r ${box.color} text-white shadow-lg`
                    : "bg-secondary text-muted-foreground opacity-50 cursor-not-allowed"
                }`}
              >
                {isOpening ? "Abrindo..." : `✨ ${box.price.toLocaleString("pt-BR")} aura`}
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}