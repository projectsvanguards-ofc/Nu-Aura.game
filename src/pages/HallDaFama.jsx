import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Crown, Sparkles, Zap, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATEGORIES = [
  { id: "aura", label: "Aura Total", icon: Sparkles, color: "from-violet-500 to-purple-500", value: (p) => p.aura || 0, suffix: " ✨" },
  { id: "xp", label: "XP Acumulado", icon: Zap, color: "from-amber-500 to-yellow-500", value: (p) => p.xp || 0, suffix: " XP" },
  { id: "level", label: "Nível Máximo", icon: Star, color: "from-sky-500 to-blue-500", value: (p) => p.bp_level || 0, suffix: "" },
];

export default function HallDaFama() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.PlayerProfile.list()
      .then(setPlayers)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <Crown className="w-6 h-6 text-yellow-400" /> Hall da Fama
            </h1>
            <p className="text-xs text-muted-foreground">As lendas eternas do NuAura</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Consultando os registros sagrados...</div>
        ) : (
          <div className="space-y-8">
            {CATEGORIES.map((cat) => {
              const top = [...players].sort((a, b) => cat.value(b) - cat.value(a)).slice(0, 5);
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className={`flex items-center gap-2 mb-3 px-1`}>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                      <cat.icon className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="font-black text-lg">{cat.label}</h2>
                  </div>
                  <div className="space-y-2">
                    {top.map((p, idx) => (
                      <motion.div
                        key={p.id}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
                          idx === 0
                            ? "border-yellow-500/50 bg-gradient-to-r from-yellow-500/15 to-amber-500/5"
                            : "border-border bg-card"
                        }`}
                      >
                        <span className="text-xl font-black w-6 text-center">
                          {idx === 0 ? "👑" : idx + 1}
                        </span>
                        <span className="text-2xl">{p.avatar_emoji || "🗿"}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{p.display_name}</p>
                          <p className="text-xs text-muted-foreground">{p.user_email}</p>
                        </div>
                        <span className={`font-black text-sm bg-gradient-to-r ${cat.color} bg-clip-text text-transparent`}>
                          {cat.value(p).toLocaleString("pt-BR")}{cat.suffix}
                        </span>
                      </motion.div>
                    ))}
                    {top.length === 0 && (
                      <p className="text-center text-sm text-muted-foreground py-4">Nenhum imortal ainda.</p>
                    )}
                  </div>
                </motion.div>
              );
            })}

            <div className="rounded-2xl border border-border bg-card p-5 text-center">
              <p className="text-3xl mb-2">🃏</p>
              <h3 className="font-black mb-1">Coleções Completas</h3>
              <p className="text-xs text-muted-foreground">
                Em breve: os primeiros jogadores a colecionar TODAS as cartas de meme entrarão para o Hall da Fama.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}