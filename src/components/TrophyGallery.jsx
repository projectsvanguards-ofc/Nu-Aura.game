import { motion } from "framer-motion";
import { TROPHIES, getEarnedTrophies } from "../lib/trophies";

const CATEGORY_LABELS = {
  duelo:   "⚔️ Duelos",
  aura:    "✨ Aura",
  nível:   "⬆️ Nível",
  combo:   "🔥 Combo",
  passe:   "🌟 Battle Pass",
  torneio: "🏆 Torneio",
  cartas:  "🃏 Coleção",
};

export default function TrophyGallery() {
  const earned = getEarnedTrophies();
  const categories = [...new Set(TROPHIES.map((t) => t.category))];

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🏅</span>
        <h3 className="font-bold">Galeria de Troféus</h3>
        <span className="ml-auto text-xs text-muted-foreground">{earned.length}/{TROPHIES.length}</span>
      </div>

      {earned.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-2">
          Nenhum troféu ainda. Continue jogando!
        </p>
      )}

      {categories.map((cat) => {
        const items = TROPHIES.filter((t) => t.category === cat);
        return (
          <div key={cat} className="mb-4">
            <p className="text-[11px] font-black uppercase tracking-widest text-muted-foreground mb-2">
              {CATEGORY_LABELS[cat] || cat}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {items.map((trophy) => {
                const isEarned = earned.includes(trophy.id);
                return (
                  <motion.div
                    key={trophy.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: isEarned ? 1 : 0.3, scale: 1 }}
                    whileHover={isEarned ? { scale: 1.1 } : {}}
                    title={`${trophy.name}: ${trophy.desc}`}
                    className={`flex flex-col items-center rounded-xl p-2 border transition-all
                      ${isEarned
                        ? "bg-yellow-500/10 border-yellow-500/40 shadow-md shadow-yellow-500/10"
                        : "bg-card border-border grayscale"}`}
                  >
                    <span className="text-2xl">{trophy.emoji}</span>
                    <p className="text-[9px] font-bold text-center leading-tight mt-1 line-clamp-2">
                      {trophy.name}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}