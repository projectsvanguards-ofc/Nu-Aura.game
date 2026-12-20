import { motion } from "framer-motion";
import { Trophy, Swords, TrendingUp, Calendar } from "lucide-react";
import { getDuelHistory, getDuelStats } from "../../lib/duelHistory";

export default function DuelHistory() {
  const history = getDuelHistory();
  const stats = getDuelStats();

  const formatDate = (iso) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = now - d;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "agora";
    if (mins < 60) return `${mins}min atrás`;
    if (hours < 24) return `${hours}h atrás`;
    if (days < 7) return `${days}d atrás`;
    return d.toLocaleDateString("pt-BR");
  };

  const resultConfig = {
    win: { icon: "🏆", color: "text-green-400", bg: "bg-green-500/10 border-green-500/30", label: "Vitória" },
    loss: { icon: "😢", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30", label: "Derrota" },
    tie: { icon: "🤝", color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/30", label: "Empate" },
  };

  return (
    <div className="space-y-4">
      {/* Stats summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <Trophy className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <p className="text-xl font-black">{stats.wins}</p>
          <p className="text-xs text-muted-foreground">Vitórias</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <Swords className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <p className="text-xl font-black">{stats.losses}</p>
          <p className="text-xs text-muted-foreground">Derrotas</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <TrendingUp className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
          <p className="text-xl font-black">{stats.winRate}%</p>
          <p className="text-xs text-muted-foreground">Taxa</p>
        </div>
      </div>

      {/* Aura from duels */}
      <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
        <span className="text-2xl">✨</span>
        <div>
          <p className="text-lg font-black text-primary">
            {stats.totalAuraFromDuels >= 0 ? "+" : ""}{stats.totalAuraFromDuels.toLocaleString("pt-BR")}
          </p>
          <p className="text-xs text-muted-foreground">Aura total em duelos ({stats.total} partidas)</p>
        </div>
      </div>

      {/* History list */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-bold text-sm">Histórico de Duelos</h3>
        </div>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            Nenhum duelo registrado ainda. Enfrente a IA ou jogue online!
          </p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {history.map((h) => {
              const cfg = resultConfig[h.result] || resultConfig.tie;
              return (
                <motion.div
                  key={h.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-center gap-3 border rounded-xl px-3 py-2.5 ${cfg.bg}`}
                >
                  <span className="text-xl">{cfg.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">{h.gameMode || "Duelo"}</p>
                    <p className="text-xs text-muted-foreground">
                      {cfg.label} • {formatDate(h.timestamp)}
                      {h.opponent ? ` • vs ${h.opponent}` : ""}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-black text-sm ${cfg.color}`}>
                      {h.auraDelta >= 0 ? "+" : ""}{h.auraDelta.toLocaleString("pt-BR")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">aura</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}