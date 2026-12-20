import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles, CheckCircle2 } from "lucide-react";

export const DAILY_ITEMS = [
  { id: "daily_comet", slot: "avatar", name: "Cometa Fugaz", emoji: "☄️", price: 777, description: "Aparece uma vez e some" },
  { id: "daily_katana", slot: "avatar", name: "Samurai Sigma", emoji: "⚔️", price: 888, description: "Honra e aura em uma blade" },
  { id: "daily_yeti", slot: "avatar", name: "Yeti Gelado", emoji: "🧊", price: 666, description: "Raridade das montanhas" },
  { id: "daily_wizard", slot: "avatar", name: "Mago da Aura", emoji: "🧙", price: 999, description: "Domina a magia da aura" },
  { id: "daily_ninja", slot: "avatar", name: "Ninja Fantasma", emoji: "🥷", price: 750, description: "Rápido e invisível" },
  { id: "daily_king", slot: "title", name: "Rei de Um Dia", emoji: "👑", price: 500, description: "Reina por 24 horas" },
  { id: "daily_lucky", slot: "title", name: "O Sortudo", emoji: "🍀", price: 444, description: "Encontrou esse item raro" },
  { id: "daily_chosen", slot: "title", name: "O Escolhido", emoji: "🌟", price: 600, description: "Destino escrito nas estrelas" },
  { id: "daily_wanderer", slot: "title", name: "Andarilho", emoji: "🌍", price: 550, description: "Viajou o mundo por aura" },
  { id: "daily_eclipse", slot: "theme", name: "Eclipse Total", emoji: "🌒", price: 900, description: "O sol e a lua em harmonia", color: "from-slate-900 to-orange-900" },
  { id: "daily_aurora", slot: "theme", name: "Aurora Boreal", emoji: "🌈", price: 850, description: "Luzes do norte raras", color: "from-teal-400 to-purple-600" },
  { id: "daily_sunset", slot: "theme", name: "Pôr do Sol", emoji: "🌅", price: 700, description: "Beleza que dura um momento", color: "from-orange-400 to-pink-600" },
  { id: "daily_thunder", slot: "theme", name: "Tempestade Elétrica", emoji: "⛈️", price: 800, description: "Raios e trovões de aura", color: "from-yellow-400 to-slate-700" },
  { id: "daily_cherry", slot: "theme", name: "Sakura", emoji: "🌸", price: 650, description: "Pétalas que duram um dia", color: "from-pink-300 to-rose-500" },
];

function getTimeUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight - now;
}

function formatCountdown(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export function getDailyItem() {
  const today = new Date().toISOString().slice(0, 10);
  const seed = today.split("-").reduce((a, b) => a + parseInt(b), 0);
  return DAILY_ITEMS[seed % DAILY_ITEMS.length];
}

export default function DailyItem({ aura, owned, equipped, onBuy }) {
  const [countdown, setCountdown] = useState(getTimeUntilMidnight());
  const item = getDailyItem();

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const isOwned = owned.includes(item.id);
  const isEquipped = equipped[item.slot] === item.id;
  const canAfford = aura >= item.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mb-4 max-w-2xl md:mx-auto"
    >
      <div className="relative overflow-hidden rounded-2xl border border-yellow-500/40 bg-gradient-to-r from-yellow-500/10 to-amber-500/5 p-4">
        {/* Badge */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black bg-yellow-500 text-black px-2 py-0.5 rounded-full animate-pulse">
              ⚡ ITEM DO DIA
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono font-bold">{formatCountdown(countdown)}</span>
          </div>
        </div>

        {/* Item */}
        <div className="flex items-center gap-4">
          {item.slot === "theme" ? (
            <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center text-2xl shrink-0`}>
              {item.emoji}
            </div>
          ) : (
            <div className="text-5xl shrink-0">{item.emoji}</div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-black text-base">{item.name}</h3>
              {isEquipped && <CheckCircle2 className="w-4 h-4 text-yellow-400" />}
            </div>
            <p className="text-xs text-muted-foreground">{item.description}</p>
            <p className="text-xs text-yellow-500 font-semibold mt-0.5">
              {item.slot === "avatar" ? "Avatar" : item.slot === "title" ? "Título" : "Tema"} exclusivo
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onBuy(item)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              isEquipped
                ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                : isOwned
                ? "bg-secondary text-foreground"
                : canAfford
                ? "bg-yellow-500 text-black"
                : "bg-secondary text-muted-foreground opacity-50 cursor-not-allowed"
            }`}
          >
            {isEquipped
              ? "✓ Eq."
              : isOwned
              ? "Equipar"
              : `✨ ${item.price.toLocaleString("pt-BR")}`}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}