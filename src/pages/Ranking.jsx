import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Trophy, Sparkles, Zap } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import TournamentBanner from "../components/TournamentBanner";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function Ranking() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("aura"); // aura | xp | level

  useEffect(() => {
    loadRanking();
  }, []);

  const loadRanking = async () => {
    setLoading(true);
    const all = await base44.entities.PlayerProfile.list();
    setPlayers(all);
    setLoading(false);
  };

  const sorted = [...players].sort((a, b) => {
    if (tab === "aura") return (b.aura || 0) - (a.aura || 0);
    if (tab === "xp") return (b.xp || 0) - (a.xp || 0);
    if (tab === "level") return (b.bp_level || 0) - (a.bp_level || 0);
    return 0;
  }).slice(0, 50);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2"><Trophy className="w-6 h-6 text-yellow-400" /> Ranking Global</h1>
            <p className="text-xs text-muted-foreground">Top jogadores de todos os tempos</p>
          </div>
        </div>

        <TournamentBanner />

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-card border border-border rounded-2xl p-1">
          {[
            { id: "aura", label: "✨ Aura" },
            { id: "xp", label: "⚡ XP" },
            { id: "level", label: "🏆 Nível" },
          ].map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Carregando ranking...</div>
        ) : (
          <div className="space-y-3">
            {/* Top 3 podium */}
            {sorted.slice(0, 3).length === 3 && (
              <div className="flex items-end justify-center gap-3 mb-6 pt-2">
                {/* 2nd */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="flex-1 text-center">
                  <div className="text-3xl mb-1">{sorted[1]?.avatar_emoji || "🗿"}</div>
                  <div className="bg-card border border-border rounded-2xl p-3 h-24 flex flex-col justify-end">
                    <p className="text-xs font-black truncate">{sorted[1]?.display_name}</p>
                    <p className="text-xs text-muted-foreground">{tab === "aura" ? `${(sorted[1]?.aura||0).toLocaleString("pt-BR")} ✨` : tab === "xp" ? `${(sorted[1]?.xp||0).toLocaleString("pt-BR")} XP` : `Nv ${sorted[1]?.bp_level||0}`}</p>
                    <div className="text-2xl mt-1">🥈</div>
                  </div>
                </motion.div>
                {/* 1st */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="flex-1 text-center">
                  <div className="text-4xl mb-1">{sorted[0]?.avatar_emoji || "🗿"}</div>
                  <div className="bg-gradient-to-b from-yellow-500/20 to-card border border-yellow-500/40 rounded-2xl p-3 h-32 flex flex-col justify-end">
                    <p className="text-xs font-black truncate">{sorted[0]?.display_name}</p>
                    <p className="text-xs text-yellow-400">{tab === "aura" ? `${(sorted[0]?.aura||0).toLocaleString("pt-BR")} ✨` : tab === "xp" ? `${(sorted[0]?.xp||0).toLocaleString("pt-BR")} XP` : `Nv ${sorted[0]?.bp_level||0}`}</p>
                    <div className="text-3xl mt-1">🥇</div>
                  </div>
                </motion.div>
                {/* 3rd */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="flex-1 text-center">
                  <div className="text-3xl mb-1">{sorted[2]?.avatar_emoji || "🗿"}</div>
                  <div className="bg-card border border-border rounded-2xl p-3 h-20 flex flex-col justify-end">
                    <p className="text-xs font-black truncate">{sorted[2]?.display_name}</p>
                    <p className="text-xs text-muted-foreground">{tab === "aura" ? `${(sorted[2]?.aura||0).toLocaleString("pt-BR")} ✨` : tab === "xp" ? `${(sorted[2]?.xp||0).toLocaleString("pt-BR")} XP` : `Nv ${sorted[2]?.bp_level||0}`}</p>
                    <div className="text-2xl mt-1">🥉</div>
                  </div>
                </motion.div>
              </div>
            )}

            {/* Rest */}
            {sorted.slice(3).map((p, idx) => (
              <motion.div key={p.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3"
              >
                <span className="w-7 text-center font-black text-muted-foreground text-sm">#{idx + 4}</span>
                <span className="text-2xl">{p.avatar_emoji || "🗿"}</span>
                <div className="flex-1">
                  <p className="font-bold text-sm">{p.display_name}</p>
                  <div className="flex gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary" />{(p.aura || 0).toLocaleString("pt-BR")}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Zap className="w-3 h-3 text-yellow-400" />{(p.xp || 0).toLocaleString("pt-BR")} XP
                    </span>
                  </div>
                </div>
                <span className="text-xs bg-secondary px-2 py-0.5 rounded-full font-bold">Nv {p.bp_level || 0}</span>
              </motion.div>
            ))}

            {sorted.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">Nenhum jogador ainda.</div>
            )}
          </div>
        )}

        {/* Quick links */}
        <div className="grid grid-cols-3 gap-2 mt-8 pt-6 border-t border-border/50">
          <Link to="/hall-da-fama" className="flex flex-col items-center gap-1 bg-card border border-border rounded-xl py-3 hover:border-yellow-500/50 transition-colors">
            <span className="text-xl">👑</span>
            <span className="text-[10px] font-bold text-muted-foreground">Hall da Fama</span>
          </Link>
          <Link to="/sobre" className="flex flex-col items-center gap-1 bg-card border border-border rounded-xl py-3 hover:border-primary/50 transition-colors">
            <span className="text-xl">📖</span>
            <span className="text-[10px] font-bold text-muted-foreground">Sobre</span>
          </Link>
          <Link to="/suporte" className="flex flex-col items-center gap-1 bg-card border border-border rounded-xl py-3 hover:border-sky-500/50 transition-colors">
            <span className="text-xl">🛟</span>
            <span className="text-[10px] font-bold text-muted-foreground">Suporte</span>
          </Link>
        </div>
      </div>
    </div>
  );
}