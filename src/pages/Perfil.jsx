import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, User, Sparkles, Star, Zap, Pencil, Check, X, Share2, ChevronRight } from "lucide-react";
import { getAura, getEquipped } from "../lib/auraStore";
import FriendsTab from "../components/FriendsTab";
import AchievementGallery from "../components/AchievementGallery";
import { getTotalXp, getLevelInfo } from "../lib/xpSystem";
import { getCurrentLevel } from "../components/BattlePass";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import EquippedDisplay from "../components/EquippedDisplay";
import MemeCardCollection from "../components/MemeCardCollection";
import TrophyGallery from "../components/TrophyGallery";
import CardMarketplace from "../components/CardMarketplace";
import ShareCard from "../components/ShareCard";

export default function Perfil() {
  const [user, setUser] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [activeTab, setActiveTab] = useState("perfil");
  const [nameInput, setNameInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const { isGuest, exitGuest } = useAuth();
  const aura = getAura();
  const equipped = getEquipped();
  const xp = getTotalXp();
  const { current } = getLevelInfo(xp);
  const bpLevel = getCurrentLevel(xp);

  useEffect(() => {
    base44.auth.me().then((u) => { setUser(u); setNameInput(u?.full_name || ""); }).catch(() => {});
  }, []);

  const handleSaveName = async () => {
    if (!nameInput.trim() || !user?.id) return;
    setSaving(true);
    await base44.entities.User.update(user.id, { full_name: nameInput.trim() });
    setUser((u) => ({ ...u, full_name: nameInput.trim() }));
    setEditingName(false);
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            <span className="font-black text-xl">Perfil</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{aura.toLocaleString("pt-BR")}</span>
        </div>
      </header>

      {/* Tab selector */}
      <div className="flex border-b border-border">
        {[{id:"perfil",label:"Perfil"},{id:"cartas",label:"🃏 Cartas"},{id:"trofeus",label:"🏅 Troféus"},{id:"amigos",label:"👥 Amigos"}].map((t) => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab===t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="max-w-md mx-auto px-4 py-8 space-y-6">

        {/* AMIGOS TAB */}
        {activeTab === "amigos" && <FriendsTab user={user} />}

        {/* CARTAS TAB */}
        {activeTab === "cartas" && (
          <div className="space-y-6">
            <MemeCardCollection />
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🏪</span>
                <h3 className="font-bold">Mercado de Cartas</h3>
              </div>
              <CardMarketplace user={user} />
            </div>
          </div>
        )}

        {/* TROFEUS TAB */}
        {activeTab === "trofeus" && <TrophyGallery />}

        {/* PERFIL TAB */}
        {activeTab === "perfil" && (
          <>
        {/* Avatar & Info */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center"
        >
          <EquippedDisplay equipped={equipped} />
          {editingName ? (
            <div className="flex items-center gap-2 mt-4">
              <input
                autoFocus
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSaveName(); if (e.key === "Escape") setEditingName(false); }}
                className="bg-secondary border border-border rounded-xl px-3 py-1.5 text-lg font-black text-center outline-none focus:border-primary w-48"
              />
              <button onClick={handleSaveName} disabled={saving} className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                <Check className="w-4 h-4" />
              </button>
              <button onClick={() => setEditingName(false)} className="p-1.5 rounded-lg bg-secondary hover:bg-border transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mt-4">
              <h2 className="text-2xl font-black">{user?.full_name || "Jogador"}</h2>
              <button onClick={() => setEditingName(true)} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-sm text-muted-foreground">{user?.email || ""}</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3"
        >
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center text-center">
            <Sparkles className="w-6 h-6 text-primary mb-1" />
            <p className="text-xl font-black">{aura.toLocaleString("pt-BR")}</p>
            <p className="text-xs text-muted-foreground">Aura</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center text-center">
            <Zap className="w-6 h-6 text-yellow-400 mb-1" />
            <p className="text-xl font-black">{xp.toLocaleString("pt-BR")}</p>
            <p className="text-xs text-muted-foreground">XP Total</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center text-center">
            <Star className="w-6 h-6 text-yellow-400 fill-yellow-400 mb-1" />
            <p className="text-xl font-black">{bpLevel}/10</p>
            <p className="text-xs text-muted-foreground">Battle Pass</p>
          </div>
        </motion.div>

        {/* Level */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card border border-border rounded-2xl p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${current.color} flex items-center justify-center text-xl font-black text-white`}>
              {current.level}
            </div>
            <div>
              <p className="font-black">{current.emoji} {current.title}</p>
              <p className="text-xs text-muted-foreground">Nível {current.level}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{xp.toLocaleString("pt-BR")} XP acumulados</p>
        </motion.div>

        {/* Detailed profile link */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
        >
          <Link to="/perfil-detalhado"
            className="w-full flex items-center gap-3 py-3 px-4 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all group">
            <span className="text-xl">📊</span>
            <div className="flex-1 text-left">
              <p className="font-bold text-sm">Perfil Detalhado</p>
              <p className="text-xs text-muted-foreground">Histórico de duelos, cartas e redes sociais</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </Link>
        </motion.div>

        {/* Share Card button */}
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          onClick={() => setShowShareCard(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary/20"
        >
          <Share2 className="w-4 h-4" />
          Compartilhar Meu Card
        </motion.button>

        {/* Conquistas */}
        <AchievementGallery />

        {/* Logout / Exit guest */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          onClick={() => isGuest ? exitGuest() : base44.auth.logout()}
          className="w-full py-3 rounded-2xl bg-destructive/10 text-destructive font-bold text-sm hover:bg-destructive/20 transition-colors"
        >
          {isGuest ? "Sair do modo convidado" : "Sair da conta"}
        </motion.button>
          </>
        )}
      </div>

      {showShareCard && <ShareCard onClose={() => setShowShareCard(false)} />}
    </div>
  );
}