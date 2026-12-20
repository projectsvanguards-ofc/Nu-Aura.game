import { motion } from "framer-motion";
import { MEME_CARDS, RARITY_CONFIG, getOwnedCards, getCardCounts } from "../lib/memeCards";

function MemeCard({ card, owned, count }) {
  const rarity = RARITY_CONFIG[card.rarity];
  const extras = count > 1 ? count - 1 : 0;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: owned ? 1 : 0.35, scale: 1 }}
      whileHover={owned ? { scale: 1.05 } : {}}
      className={`relative rounded-2xl border-2 p-3 flex flex-col items-center text-center transition-all
        ${owned ? `${rarity.bg} bg-card shadow-lg ${rarity.glow}` : "border-border bg-card/50 grayscale"}`}
    >
      <div className="text-3xl mb-1">{card.emoji}</div>
      <p className={`text-[11px] font-black uppercase tracking-widest mb-0.5 ${owned ? rarity.color : "text-muted-foreground"}`}>
        {rarity.label}
      </p>
      <p className="text-xs font-bold leading-tight">{card.name}</p>
      {!owned && (
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl">
          <span className="text-xl">🔒</span>
        </div>
      )}
      {extras > 0 && (
        <span className="absolute top-1.5 right-1.5 bg-primary text-primary-foreground text-[10px] font-black px-1.5 py-0.5 rounded-full leading-none">
          +{extras}
        </span>
      )}
    </motion.div>
  );
}

export default function MemeCardCollection() {
  const owned = getOwnedCards();
  const counts = getCardCounts();
  const missing = MEME_CARDS.filter((c) => !owned.includes(c.id));
  const rarityOrder = ["comum", "incomum", "raro", "épico", "lendário"];

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">🃏</span>
            <h3 className="font-bold">Álbum de Memes</h3>
          </div>
          <span className="text-sm font-black text-primary">{owned.length}/{MEME_CARDS.length}</span>
        </div>
        <div className="h-2.5 bg-secondary rounded-full overflow-hidden mb-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(owned.length / MEME_CARDS.length) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
          />
        </div>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <span className="text-green-400 font-bold">✓ {owned.length} coletadas</span>
          <span>·</span>
          <span className="text-yellow-400 font-bold">🔒 {missing.length} faltando</span>
        </div>
      </div>

      {/* Missing cards highlight */}
      {missing.length > 0 && missing.length <= 5 && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4">
          <p className="text-xs font-black uppercase tracking-widest text-yellow-400 mb-2">🎯 Faltam só {missing.length}!</p>
          <div className="flex flex-wrap gap-2">
            {missing.map((card) => {
              const cfg = RARITY_CONFIG[card.rarity];
              return (
                <div key={card.id} className="flex items-center gap-1.5 bg-card rounded-xl px-2 py-1 border border-border">
                  <span>{card.emoji}</span>
                  <div>
                    <p className="text-xs font-bold leading-none">{card.name}</p>
                    <p className={`text-[9px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Cards grid by rarity */}
      {owned.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          Suba de nível para desbloquear cartas!
        </p>
      ) : null}

      {rarityOrder.map((rarity) => {
        const cards = MEME_CARDS.filter((c) => c.rarity === rarity);
        const config = RARITY_CONFIG[rarity];
        return (
          <div key={rarity}>
            <p className={`text-[11px] font-black uppercase tracking-widest mb-2 ${config.color}`}>
              {config.label} ({cards.filter(c => owned.includes(c.id)).length}/{cards.length})
            </p>
            <div className="grid grid-cols-3 gap-2">
              {cards.map((card) => (
                <MemeCard
                  key={card.id}
                  card={card}
                  owned={owned.includes(card.id)}
                  count={counts[card.id] || 0}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}