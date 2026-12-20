import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Clock, ChevronDown, ChevronUp, Crown } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Tournament resets every Monday 00:00
function getNextMonday() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun,1=Mon...
  const daysUntilMonday = day === 1 ? 7 : ((8 - day) % 7) || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + daysUntilMonday);
  next.setHours(0, 0, 0, 0);
  return next;
}

function formatCountdown(ms) {
  if (ms <= 0) return "00:00:00";
  const totalSecs = Math.floor(ms / 1000);
  const days = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins = Math.floor((totalSecs % 3600) / 60);
  const secs = totalSecs % 60;
  if (days > 0) return `${days}d ${String(hours).padStart(2,"0")}h ${String(mins).padStart(2,"0")}m`;
  return `${String(hours).padStart(2,"0")}:${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}`;
}

const PRIZES = [
  { pos: 1, emoji: "🥇", label: "1º lugar", prize: "15.000 ✨ + Título Exclusivo" },
  { pos: 2, emoji: "🥈", label: "2º lugar", prize: "8.000 ✨" },
  { pos: 3, emoji: "🥉", label: "3º lugar", prize: "4.000 ✨" },
  { pos: 4, emoji: "🎖️", label: "Top 10", prize: "1.000 ✨" },
];

export default function TournamentBanner() {
  const [countdown, setCountdown] = useState("");
  const [open, setOpen] = useState(false);
  const [topPlayers, setTopPlayers] = useState([]);

  useEffect(() => {
    const tick = () => {
      const diff = getNextMonday() - new Date();
      setCountdown(formatCountdown(diff));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (open) {
      base44.entities.PlayerProfile.list().then((all) => {
        const sorted = [...all].sort((a, b) => (b.aura || 0) - (a.aura || 0)).slice(0, 5);
        setTopPlayers(sorted);
      });
    }
  }, [open]);

  return (
    <div className="max-w-md mx-auto px-4 pb-4">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-yellow-500/40 bg-gradient-to-r from-yellow-500/10 via-amber-500/5 to-orange-500/10 overflow-hidden"
      >
        {/* Header row */}
        <button onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-3 px-4 py-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-yellow-400" />
          </div>
          <div className="flex-1 text-left">
            <div className="font-black text-yellow-300 text-sm">Torneio Semanal de Aura</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock className="w-3 h-3 text-yellow-500" />
              <span className="text-xs text-yellow-500 font-bold">{countdown}</span>
              <span className="text-xs text-muted-foreground">para encerrar</span>
            </div>
          </div>
          {open ? <ChevronUp className="w-4 h-4 text-yellow-400" /> : <ChevronDown className="w-4 h-4 text-yellow-400" />}
        </button>

        {/* Expanded */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3">
                {/* Prizes */}
                <div className="bg-black/20 rounded-xl p-3">
                  <p className="text-xs font-black text-yellow-400 uppercase tracking-wider mb-2">🏆 Premiação</p>
                  <div className="space-y-1.5">
                    {PRIZES.map((p) => (
                      <div key={p.pos} className="flex items-center gap-2">
                        <span className="text-base">{p.emoji}</span>
                        <span className="text-xs text-muted-foreground w-14">{p.label}</span>
                        <span className="text-xs font-bold text-yellow-300">{p.prize}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Current leaders */}
                {topPlayers.length > 0 && (
                  <div>
                    <p className="text-xs font-black text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                      <Crown className="w-3 h-3" /> Líderes Atuais
                    </p>
                    <div className="space-y-1.5">
                      {topPlayers.map((p, i) => (
                        <div key={p.id} className="flex items-center gap-2 bg-black/20 rounded-lg px-3 py-2">
                          <span className="text-sm w-5">{["🥇","🥈","🥉","4️⃣","5️⃣"][i]}</span>
                          <span className="text-base">{p.avatar_emoji || "🗿"}</span>
                          <span className="text-xs font-bold flex-1 truncate">{p.display_name}</span>
                          <span className="text-xs text-yellow-400 font-bold">{(p.aura||0).toLocaleString("pt-BR")} ✨</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-[10px] text-muted-foreground text-center">
                  Acumule mais Aura até segunda-feira para ganhar prêmios!
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}