import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, User, Sparkles, Swords, Layers, Link2, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { getAura, getEquipped } from "../lib/auraStore";
import { getTotalXp, getLevelInfo } from "../lib/xpSystem";
import { getCurrentLevel } from "../components/BattlePass";
import { getOwnedCards, MEME_CARDS, RARITY_CONFIG, getCardCounts } from "../lib/memeCards";
import { getEarnedTrophies, TROPHIES } from "../lib/trophies";
import { getDuelStats, getTotalAuraEarned } from "../lib/duelHistory";
import { getUnlocked, ACHIEVEMENTS } from "../lib/achievements";
import EquippedDisplay from "../components/EquippedDisplay";
import DuelHistory from "../components/duel/DuelHistory";
import SocialLinks from "../components/SocialLinks";
import ShareCard from "../components/ShareCard";
import { Share2 } from "lucide-react";

export default function PerfilDetalhado() {
  const { user, isGuest } = useAuth();
  const [activeTab, setActiveTab] = useState("duelos");
  const [showShareCard, setShowShareCard] = useState(false);

  const aura = getAura();
  const totalEarned = getTotalAuraEarned();
  const equipped = getEquipped();
  const xp = getTotalXp();
  const { current } = getLevelInfo(xp);
  const bpLevel = getCurrentLevel(xp);
  const ownedCards = getOwnedCards();
  const cardCounts = getCardCounts();
  const earnedTrophies = getEarnedTrophies();
  const earnedAchievements = getUnlocked();
  const duelStats = getDuelStats();

  const collectionStats = {
    comum: ownedCards.filter((id) => MEME_CARDS.find((c) => c.id === id)?.rarity === "comum").length,
    incomum: ownedCards.filter((id) => MEME_CARDS.find((c) => c.id === id)?.rarity === "incomum").length,
    raro: ownedCards.filter((id) => MEME_CARDS.find((c) => c.id === id)?.rarity === "raro").length,
    "épico": ownedCards.filter((id) => MEME_CARDS.find((c) => c.id === id)?.rarity === "épico").length,
    "lendário": ownedCards.filter((id) => MEME_CARDS.find((c) => c.id === id)?.rarity === "lendário").length,
  };

  const tabs = [
    { id: "duelos", label: "Duelos", icon: Swords },
    { id: "cartas", label: "Cartas", icon: Layers },
    { id: "social", label: "Social", icon: Link2 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/perfil" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            <span className="font-black text-xl">Perfil Detalhado</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{aura.toLocaleString("pt-BR")}</span>
        </div>
      </header>

      {/* Hero card */}
      <div className="max-w-md mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center"
        >
          <EquippedDisplay equipped={equipped} level={current.level} />
          <h2 className="text-2xl font-black mt-2">{user?.full_name || "Jogador"}</h2>
          <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs font-bold bg-primary/10 text-primary px-3 py-1 rounded-full">
              {current.emoji} {current.title}
            </span>
            <span className="text-xs font-bold bg-secondary px-3 py-1 rounded-full">
              Nível {current.level}
            </span>
          </div>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          <div className="bg-card border border-border rounded-xl p-3 text-center">
            <Sparkles className="w-4 h-4 text-primary mx-auto mb-0.5" />
            <p className="text-sm font-black">{aura.toLocaleString("pt-BR")}</p>
            <p className="text-[10px] text-muted-foreground">Aura</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-3 text-center">
            <TrendingUp className="w-4 h-4 text-green-400 mx-auto mb-0.5" />
            <p className="text-sm font-black">{totalEarned.toLocaleString("pt-BR")}</p>
            <p className="text-[10px] text-muted-foreground">Total Ganho</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-3 text-center">
            <Swords className="w-4 h-4 text-red-400 mx-auto mb-0.5" />
            <p className="text-sm font-black">{duelStats.wins}</p>
            <p className="text-[10px] text-muted-foreground">Vitórias</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-3 text-center">
            <Layers className="w-4 h-4 text-purple-400 mx-auto mb-0.5" />
            <p className="text-sm font-black">{ownedCards.length}</p>
            <p className="text-[10px] text-muted-foreground">Cartas</p>
          </div>
        </div>

        {/* Share button */}
        <motion.button
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => setShowShareCard(true)}
          className="w-full flex items-center justify-center gap-2 py-3 mt-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20"
        >
          <Share2 className="w-4 h-4" />
          Compartilhar Meu Card
        </motion.button>

        {/* Tabs */}
        <div className="flex border-b border-border mt-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex-1 py-3 text-sm font-bold transition-colors flex items-center justify-center gap-1.5 ${activeTab === t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "duelos" && (
            <motion.div key="duelos" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pt-4">
              <DuelHistory />
            </motion.div>
          )}

          {activeTab === "cartas" && (
            <motion.div key="cartas" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pt-4 space-y-4">
              {/* Rarity breakdown */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <h3 className="font-bold text-sm mb-3">Coleção por Raridade</h3>
                <div className="space-y-2">
                  {Object.entries(RARITY_CONFIG).map(([rarity, cfg]) => (
                    <div key={rarity} className="flex items-center gap-3">
                      <span className={`text-xs font-bold ${cfg.color} w-20 capitalize`}>{cfg.label}</span>
                      <div className="flex-1 bg-secondary rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${rarity === "comum" ? "bg-slate-400" : rarity === "incomum" ? "bg-green-400" : rarity === "raro" ? "bg-blue-400" : rarity === "épico" ? "bg-purple-400" : "bg-yellow-400"}`}
                          style={{ width: `${MEME_CARDS.filter((c) => c.rarity === rarity).length ? (collectionStats[rarity] / MEME_CARDS.filter((c) => c.rarity === rarity).length) * 100 : 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground w-12 text-right">{collectionStats[rarity]}/{MEME_CARDS.filter((c) => c.rarity === rarity).length}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* All cards grid */}
              <div className="bg-card border border-border rounded-2xl p-4">
                <h3 className="font-bold text-sm mb-3">Todas as Cartas ({ownedCards.length}/{MEME_CARDS.length})</h3>
                <div className="grid grid-cols-3 gap-2">
                  {MEME_CARDS.map((card) => {
                    const owned = ownedCards.includes(card.id);
                    const count = cardCounts[card.id] || 0;
                    const cfg = RARITY_CONFIG[card.rarity];
                    return (
                      <div key={card.id}
                        className={`relative border rounded-xl p-2 text-center transition-all ${owned ? cfg.bg + " " + cfg.glow : "border-border bg-secondary/50 opacity-30 grayscale"}`}>
                        <div className="text-2xl mb-1">{owned ? card.emoji : "🔒"}</div>
                        <p className={`text-[10px] font-bold leading-tight ${owned ? cfg.color : "text-muted-foreground"}`}>{card.name}</p>
                        <p className={`text-[9px] ${cfg.color} capitalize`}>{cfg.label}</p>
                        {count > 1 && (
                          <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                            {count}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "social" && (
            <motion.div key="social" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pt-4 space-y-4">
              <SocialLinks displayName={user?.full_name} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {showShareCard && <ShareCard onClose={() => setShowShareCard(false)} />}
    </div>
  );
}