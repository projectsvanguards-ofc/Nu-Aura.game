import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Timer, CheckCircle2 } from "lucide-react";

export const ALL_LIMITED = [
  { id: "ltd_dragon", slot: "avatar", name: "Dragão Lendário", emoji: "🐉", price: 2500, description: "Criatura mítica raramente vista" },
  { id: "ltd_ghost", slot: "avatar", name: "Espírito Etéreo", emoji: "👻", price: 1800, description: "Aparece e desaparece" },
  { id: "ltd_robot", slot: "avatar", name: "Robô do Futuro", emoji: "🤖", price: 2200, description: "Tecnologia de outro século" },
  { id: "ltd_alien", slot: "avatar", name: "Alienígena", emoji: "👽", price: 3000, description: "De galáxias distantes" },
  { id: "ltd_vampire", slot: "avatar", name: "Vampiro Nobre", emoji: "🧛", price: 2800, description: "Eterno e misterioso" },
  { id: "ltd_wizard2", slot: "avatar", name: "Feiticeiro Sombrio", emoji: "🧙‍♂️", price: 3200, description: "Domina a magia proibida" },
  { id: "ltd_title_omega", slot: "title", name: "Ômega", emoji: "Ω", price: 4000, description: "O fim e o começo de tudo" },
  { id: "ltd_title_aura_god", slot: "title", name: "Deus da Aura", emoji: "⚡", price: 5000, description: "Transcendeu os limites" },
  { id: "ltd_title_specter", slot: "title", name: "Espectro", emoji: "👁️", price: 3500, description: "Visto por poucos" },
  { id: "ltd_theme_void", slot: "theme", name: "Vazio Eterno", emoji: "🌌", price: 4500, description: "O nada que tudo contém", color: "from-slate-950 to-indigo-950" },
  { id: "ltd_theme_blood", slot: "theme", name: "Lua de Sangue", emoji: "🩸", price: 3800, description: "Só aparece em eclipses", color: "from-red-900 to-rose-700" },
  { id: "ltd_theme_cosmos", slot: "theme", name: "Cosmos Infinito", emoji: "🪐", price: 4200, description: "O universo em suas mãos", color: "from-blue-900 to-violet-700" },
];

// Rotate 3 items every 6 hours based on current time window
function getLimitedItems() {
  const now = Date.now();
  const windowMs = 6 * 60 * 60 * 1000; // 6 hours
  const windowIndex = Math.floor(now / windowMs);
  const seed = windowIndex % Math.floor(ALL_LIMITED.length / 3);
  return ALL_LIMITED.slice(seed * 3, seed * 3 + 3);
}

function getTimeUntilNextRotation() {
  const now = Date.now();
  const windowMs = 6 * 60 * 60 * 1000;
  const next = (Math.floor(now / windowMs) + 1) * windowMs;
  return next - now;
}

function formatCountdown(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function LimitedItems({ aura, owned, equipped, onBuy }) {
  const [items] = useState(getLimitedItems);
  const [countdown, setCountdown] = useState(getTimeUntilNextRotation());

  useEffect(() => {
    const interval = setInterval(() => setCountdown(getTimeUntilNextRotation()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mx-4 mb-6 max-w-2xl md:mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black bg-red-500 text-white px-2 py-0.5 rounded-full">
            🔥 TEMPO LIMITADO
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Timer className="w-3.5 h-3.5 text-red-400" />
          <span className="font-mono font-bold text-red-400">{formatCountdown(countdown)}</span>
        </div>
      </div>

      {/* Items row */}
      <div className="grid grid-cols-3 gap-3">
        {items.map((item, i) => {
          const isOwned = owned.includes(item.id);
          const isEquipped = equipped[item.slot] === item.id;
          const canAfford = aura >= item.price;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`relative overflow-hidden rounded-2xl border p-3 flex flex-col items-center text-center transition-all ${
                isEquipped
                  ? "border-red-500/50 bg-red-500/10"
                  : "border-red-500/20 bg-card"
              }`}
            >
              {/* Glow top bar */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-500 to-orange-400" />

              {isEquipped && (
                <div className="absolute top-2 right-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-red-400" />
                </div>
              )}
              {isOwned && !isEquipped && (
                <div className="absolute top-2 left-2">
                  <span className="text-xs bg-secondary text-muted-foreground px-1.5 py-0.5 rounded-full text-[10px]">Seu</span>
                </div>
              )}

              {item.slot === "theme" ? (
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-xl mb-2 mt-1`}>
                  {item.emoji}
                </div>
              ) : (
                <div className="text-4xl mb-2 mt-1">{item.emoji}</div>
              )}

              <h3 className="font-bold text-xs mb-0.5 leading-tight">{item.name}</h3>
              <p className="text-[10px] text-muted-foreground mb-2 leading-tight">{item.description}</p>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => onBuy(item)}
                className={`w-full py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  isEquipped
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : isOwned
                    ? "bg-secondary text-foreground"
                    : canAfford
                    ? "bg-gradient-to-r from-red-500 to-orange-400 text-white"
                    : "bg-secondary text-muted-foreground cursor-not-allowed opacity-50"
                }`}
              >
                {isEquipped ? "✓ Eq." : isOwned ? "Equipar" : `✨ ${item.price.toLocaleString("pt-BR")}`}
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}