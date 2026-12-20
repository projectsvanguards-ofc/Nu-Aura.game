import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Lock, Search, X } from "lucide-react";
import { ACHIEVEMENTS, getUnlocked } from "../lib/achievements";

const CATEGORIES = [
  { id: "all", label: "Todas", emoji: "🏆" },
  { id: "manual", label: "Especiais", emoji: "⭐" },
  { id: "aura", label: "Aura", emoji: "✨" },
  { id: "xp", label: "XP", emoji: "🔮" },
  { id: "combo", label: "Combo", emoji: "🔥" },
  { id: "games", label: "Partidas", emoji: "🎮" },
  { id: "duelwins", label: "Duelos", emoji: "⚔️" },
  { id: "cards", label: "Cartas", emoji: "🃏" },
  { id: "earned", label: "Aura Ganha", emoji: "💰" },
];

function getCategory(id) {
  if (!id.startsWith("g_")) return "manual";
  if (id.startsWith("g_aura_")) return "aura";
  if (id.startsWith("g_xp_")) return "xp";
  if (id.startsWith("g_combo_")) return "combo";
  if (id.startsWith("g_games_")) return "games";
  if (id.startsWith("g_duelwins_")) return "duelwins";
  if (id.startsWith("g_cards_")) return "cards";
  if (id.startsWith("g_earned_")) return "earned";
  return "manual";
}

export default function AchievementGallery() {
  const [filter, setFilter] = useState("all");
  const [showLocked, setShowLocked] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const earnedIds = useMemo(() => getUnlocked(), []);
  const earnedSet = useMemo(() => new Set(earnedIds), [earnedIds]);

  const filtered = useMemo(() => {
    return ACHIEVEMENTS.filter((a) => {
      const cat = getCategory(a.id);
      if (filter !== "all" && cat !== filter) return false;
      if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.desc.toLowerCase().includes(search.toLowerCase())) return false;
      if (!showLocked && !earnedSet.has(a.id)) return false;
      return true;
    });
  }, [filter, showLocked, search, earnedSet]);

  const earnedCount = earnedIds.length;
  const pct = Math.round((earnedCount / ACHIEVEMENTS.length) * 100);

  // Count per category
  const catCounts = useMemo(() => {
    const counts = {};
    ACHIEVEMENTS.forEach((a) => {
      const c = getCategory(a.id);
      counts[c] = counts[c] || { total: 0, earned: 0 };
      counts[c].total++;
      if (earnedSet.has(a.id)) counts[c].earned++;
    });
    return counts;
  }, [earnedSet]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="bg-card border border-border rounded-2xl p-5"
    >
      {/* Header with progress */}
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-5 h-5 text-yellow-400" />
        <h3 className="font-bold">Conquistas</h3>
        <span className="ml-auto text-xs font-bold text-yellow-400">{earnedCount}/{ACHIEVEMENTS.length}</span>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{pct}% completo</span>
          <span className="text-yellow-400 font-bold">{earnedCount} desbloqueadas</span>
        </div>
        <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-yellow-500 via-amber-400 to-yellow-300"
          />
        </div>
      </div>

      {/* Category filters */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1 scrollbar-hide">
        {CATEGORIES.map((c) => {
          const counts = catCounts[c.id] || { earned: 0, total: 0 };
          const isActive = filter === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{c.emoji}</span>
              <span>{c.label}</span>
              <span className={`text-[10px] ${isActive ? "text-primary-foreground/70" : "text-muted-foreground/60"}`}>
                {counts.earned}/{counts.total}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + toggle */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 flex items-center gap-2 bg-secondary rounded-xl px-3 py-2">
          <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar conquista..."
            className="flex-1 bg-transparent outline-none text-xs placeholder:text-muted-foreground/50"
          />
          {search && (
            <button onClick={() => setSearch("")} className="text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowLocked((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
            showLocked ? "bg-primary/15 text-primary border border-primary/30" : "bg-secondary text-muted-foreground"
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          {showLocked ? "Todas" : "Só minhas"}
        </button>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8">
          {search ? "Nenhuma conquista encontrada 🔍" : "Nenhuma conquista nesta categoria ainda. Jogue para desbloquear!"}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {filtered.slice(0, 60).map((a, i) => {
            const earned = earnedSet.has(a.id);
            return (
              <motion.button
                key={a.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.01, 0.3) }}
                onClick={() => setSelected(a)}
                className={`relative flex flex-col items-center gap-1 rounded-xl p-2.5 transition-all hover:scale-105 ${
                  earned
                    ? "bg-gradient-to-br from-yellow-500/15 to-amber-500/5 border border-yellow-500/30"
                    : "bg-secondary/50 border border-border opacity-50"
                }`}
              >
                <span className={`text-2xl ${earned ? "" : "grayscale"}`}>{earned ? a.emoji : "🔒"}</span>
                <span className="text-[10px] font-bold text-center leading-tight line-clamp-2 min-h-[24px]">{a.title}</span>
                <span className={`text-[9px] font-bold ${earned ? "text-yellow-400" : "text-muted-foreground/50"}`}>
                  +{a.reward.toLocaleString("pt-BR")}
                </span>
                {earned && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(250,204,21,0.8)]" />
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {filtered.length > 60 && (
        <p className="text-center text-xs text-muted-foreground mt-3">
          Mostrando 60 de {filtered.length} — use a busca para filtrar
        </p>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-3xl p-6 max-w-xs w-full text-center relative"
            >
              <button onClick={() => setSelected(null)} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
              <div className={`text-6xl mb-3 ${earnedSet.has(selected.id) ? "" : "grayscale opacity-40"}`}>
                {earnedSet.has(selected.id) ? selected.emoji : "🔒"}
              </div>
              <h3 className="font-black text-lg mb-1">{selected.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{selected.desc}</p>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="bg-yellow-500/15 text-yellow-400 text-sm font-bold px-3 py-1 rounded-full">
                  ✨ +{selected.reward.toLocaleString("pt-BR")}
                </span>
              </div>
              <div className={`text-xs font-bold px-3 py-1.5 rounded-full inline-block ${
                earnedSet.has(selected.id)
                  ? "bg-green-500/15 text-green-400"
                  : "bg-secondary text-muted-foreground"
              }`}>
                {earnedSet.has(selected.id) ? "✓ Desbloqueada" : "🔒 Bloqueada"}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}