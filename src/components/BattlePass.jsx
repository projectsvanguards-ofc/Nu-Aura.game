import { motion, AnimatePresence } from "framer-motion";
import { Star, ChevronDown, ChevronUp, Lock, CheckCircle2 } from "lucide-react";
import { useState } from "react";

export const BP_TIERS = [
{ level: 1, xpRequired: 50, reward: 200, emoji: "⚡", label: "Iniciante" },
{ level: 2, xpRequired: 120, reward: 350, emoji: "🔥", label: "Aquecendo" },
{ level: 3, xpRequired: 220, reward: 500, emoji: "💪", label: "Determinado" },
{ level: 4, xpRequired: 380, reward: 750, emoji: "🧠", label: "Estrategista" },
{ level: 5, xpRequired: 600, reward: 1000, emoji: "👑", label: "Veterano" },
{ level: 6, xpRequired: 900, reward: 1500, emoji: "🗿", label: "Sigma" },
{ level: 7, xpRequired: 1300, reward: 2000, emoji: "🌟", label: "Lendário" },
{ level: 8, xpRequired: 1800, reward: 3000, emoji: "💎", label: "Diamante" },
{ level: 9, xpRequired: 2500, reward: 4000, emoji: "🐉", label: "Dragão" },
{ level: 10, xpRequired: 3500, reward: 6000, emoji: "🌌", label: "Transcendido" }];


export function getCurrentLevel(xp) {
  let level = 0;
  for (const tier of BP_TIERS) {
    if (xp >= tier.xpRequired) level = tier.level;else
    break;
  }
  return level;
}

export default function BattlePass({ bpData, onClaim }) {
  const [open, setOpen] = useState(true);
  const { xp = 0, claimed = [] } = bpData;

  const currentLevel = getCurrentLevel(xp);
  const nextTier = BP_TIERS.find((t) => xp < t.xpRequired);
  const progressXp = nextTier ? xp - (BP_TIERS[nextTier.level - 2]?.xpRequired || 0) : xp;
  const neededXp = nextTier ?
  nextTier.xpRequired - (BP_TIERS[nextTier.level - 2]?.xpRequired || 0) :
  1;
  const progressPct = nextTier ? Math.min(progressXp / neededXp * 100, 100) : 100;

  return (
    <div className="max-w-md mx-auto px-4 pb-6">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between mb-3">
        
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
          <span className="font-bold text-sm uppercase tracking-widest text-muted-foreground">PASSE DE AURA

          </span>
          <span className="bg-yellow-500/20 text-yellow-400 text-xs font-bold px-2 py-0.5 rounded-full">
            Nível {currentLevel}/10
          </span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </button>

      <AnimatePresence>
        {open &&
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden space-y-2">
          
            {/* XP Progress bar */}
            <div className="bg-card border border-border rounded-xl px-4 py-3 mb-3">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted-foreground font-medium">{xp} XP total</span>
                {nextTier ?
              <span className="text-yellow-400 font-bold">Próximo: {nextTier.xpRequired} XP</span> :

              <span className="text-yellow-400 font-bold">Passe completo! 🏆</span>
              }
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="h-full rounded-full bg-gradient-to-r from-yellow-500 to-amber-400" />
              
              </div>
            </div>

            {/* Tiers */}
            {BP_TIERS.map((tier, i) => {
            const unlocked = xp >= tier.xpRequired;
            const isClaimed = claimed.includes(tier.level);
            const canClaim = unlocked && !isClaimed;

            return (
              <motion.div
                key={tier.level}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 transition-all ${
                isClaimed ?
                "border-yellow-500/20 bg-yellow-500/5 opacity-60" :
                canClaim ?
                "border-yellow-500/50 bg-yellow-500/10" :
                "border-border bg-card"}`
                }>
                
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black shrink-0 ${
                unlocked ? "bg-yellow-500 text-black" : "bg-secondary text-muted-foreground"}`
                }>
                    {unlocked ? tier.level : <Lock className="w-3.5 h-3.5" />}
                  </div>
                  <span className="text-xl">{tier.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{tier.label}</p>
                    <p className="text-xs text-muted-foreground">{tier.xpRequired} XP necessário</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-xs font-bold text-yellow-400">+{tier.reward.toLocaleString("pt-BR")}</span>
                    {isClaimed ?
                  <CheckCircle2 className="w-5 h-5 text-yellow-400" /> :
                  canClaim ?
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onClaim(tier)}
                    className="bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-lg">
                    
                        Coletar
                      </motion.button> :

                  <Lock className="w-4 h-4 text-muted-foreground/40" />
                  }
                  </div>
                </motion.div>);

          })}
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}