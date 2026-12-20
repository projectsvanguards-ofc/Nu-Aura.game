import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, X, Check } from "lucide-react";
import { FACTIONS, getFaction, getFactionInfo, joinFaction, leaveFaction } from "../lib/factions";

export default function FactionCard() {
  const [faction, setFaction] = useState(getFaction);
  const [picking, setPicking] = useState(false);
  const info = getFactionInfo(faction);

  if (!info) {
    return (
      <div className="max-w-md mx-auto px-4 pb-2">
        <button
          onClick={() => setPicking(true)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-primary/40 bg-gradient-to-r from-primary/10 to-accent/5 hover:border-primary/60 transition-all"
        >
          <Shield className="w-5 h-5 text-primary" />
          <div className="flex-1 text-left">
            <p className="text-sm font-black text-primary">Entrar numa Facção</p>
            <p className="text-xs text-muted-foreground">Escolha seu clã e ganhe bônus permanentes</p>
          </div>
          <span className="text-xs font-bold text-primary">→</span>
        </button>

        <AnimatePresence>
          {picking && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPicking(false)}
              className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-card border border-border rounded-3xl p-5 w-full max-w-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-lg">Escolha sua Facção</h3>
                  <button onClick={() => setPicking(false)} className="text-muted-foreground"><X className="w-5 h-5" /></button>
                </div>
                <div className="space-y-2">
                  {FACTIONS.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => { joinFaction(f.id); setFaction(f.id); setPicking(false); }}
                      className="w-full flex items-center gap-3 rounded-2xl border border-border hover:border-primary/50 p-3 text-left transition-all"
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl`}>{f.emoji}</div>
                      <div className="flex-1">
                        <p className="font-black text-sm">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{f.desc}</p>
                        <p className="text-xs font-bold text-primary mt-0.5">{f.bonus}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 pb-2">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border border-border bg-gradient-to-r ${info.color} bg-opacity-10`}>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center text-xl shadow-lg`}>{info.emoji}</div>
        <div className="flex-1">
          <p className="text-sm font-black">{info.name}</p>
          <p className="text-xs text-muted-foreground">{info.bonus}</p>
        </div>
        <button
          onClick={() => { leaveFaction(); setFaction(null); }}
          className="text-xs text-muted-foreground hover:text-red-400 font-bold"
        >
          Sair
        </button>
      </div>
    </div>
  );
}