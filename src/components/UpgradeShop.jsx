import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check, Lock, Zap } from "lucide-react";
import { UPGRADES, getUpgradeLevels, getUpgradeCost, getUpgradeLevel, buyUpgrade } from "../lib/upgrades";
import { RARITY_CONFIG } from "../lib/memeCards";
import { getAura } from "../lib/auraStore";
import { SFX } from "../lib/audioManager";

export default function UpgradeShop() {
  const [aura, setAura] = useState(getAura);
  const [levels, setLevels] = useState(getUpgradeLevels);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    setAura(getAura());
    setLevels(getUpgradeLevels());
  }, []);

  const handleBuy = (id) => {
    const result = buyUpgrade(id);
    if (result.success) {
      setAura(getAura());
      setLevels(getUpgradeLevels());
      setFlash(id);
      SFX.levelUp();
      setTimeout(() => setFlash(null), 800);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-black">⚡ Melhorias</h2>
          <p className="text-xs text-muted-foreground">Gaste Aura para turbinar seus ganhos</p>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{aura.toLocaleString("pt-BR")}</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mb-3 text-xs">
        <span className="flex items-center gap-1 bg-primary/15 text-primary px-2 py-1 rounded-full font-bold">
          ✨ Multiplica Aura
        </span>
        <span className="text-muted-foreground">Itens destacados aumentam seus ganhos</span>
      </div>

      {/* Upgrade cards */}
      {UPGRADES.map((u, i) => {
        const level = levels[u.id] || 0;
        const maxed = level >= u.maxLevel;
        const cost = getUpgradeCost(u, level);
        const canAfford = aura >= cost;
        const isFlash = flash === u.id;

        return (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative bg-card border rounded-2xl p-4 transition-all ${
              isFlash ? "border-primary shadow-lg shadow-primary/30 scale-[1.02]" :
              u.multipliesAura ? `${RARITY_CONFIG[u.rarity].bg} ${RARITY_CONFIG[u.rarity].glow}` :
              "border-border"
            }`}
          >
            {u.multipliesAura && (
              <span className="absolute -top-2 left-3 text-[9px] font-black bg-primary text-primary-foreground px-2 py-0.5 rounded-full">
                ✨ Multiplica Aura
              </span>
            )}
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                level > 0 ? "bg-gradient-to-br from-primary/20 to-accent/10" : "bg-secondary"
              }`}>
                {u.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-bold text-sm">{u.name}</h3>
                  <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${RARITY_CONFIG[u.rarity].color} bg-secondary`}>
                    {RARITY_CONFIG[u.rarity].label}
                  </span>
                  {level > 0 && (
                    <span className="text-[10px] font-black bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">
                      Nv {level}/{u.maxLevel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{u.desc}</p>

                {/* Level pips */}
                <div className="flex gap-1 mt-2">
                  {Array.from({ length: u.maxLevel }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 flex-1 rounded-full transition-all ${
                        idx < level ? "bg-gradient-to-r from-primary to-accent" : "bg-secondary"
                      }`}
                    />
                  ))}
                </div>

                {/* Current effect */}
                {level > 0 && (
                  <p className="text-xs font-bold text-primary mt-1.5">
                    Atual: {u.formatEffect(level)}
                  </p>
                )}
              </div>
            </div>

            {/* Buy button */}
            <div className="mt-3">
              {maxed ? (
                <div className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-yellow-500/10 text-yellow-400 font-bold text-sm">
                  <Check className="w-4 h-4" /> Nível Máximo
                </div>
              ) : (
                <button
                  onClick={() => handleBuy(u.id)}
                  disabled={!canAfford}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl font-bold text-sm transition-all ${
                    canAfford
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]"
                      : "bg-secondary text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {canAfford ? <Zap className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    {canAfford ? "Comprar" : "Sem Aura"}
                  </span>
                  <span className="flex items-center gap-1">
                    ✨ {cost.toLocaleString("pt-BR")}
                    {level > 0 && <span className="text-[10px] opacity-70">→ Nv {level + 1}</span>}
                  </span>
                </button>
              )}
            </div>

            {/* Flash effect */}
            <AnimatePresence>
              {isFlash && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1.2 }}
                  exit={{ opacity: 0 }}
                  className="absolute -top-2 -right-2 text-2xl"
                >
                  ⬆️
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}