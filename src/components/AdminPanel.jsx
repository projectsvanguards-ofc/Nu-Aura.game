import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Settings2, Sparkles, Zap, ScrollText, Award, Trophy, ChevronDown, ChevronUp, Check, RotateCcw, Music, Volume2 } from "lucide-react";
import { setAura, getAura } from "../lib/auraStore";
import { getTotalXp, addTotalXp } from "../lib/xpSystem";
import { ACHIEVEMENTS } from "../lib/achievements";
import { TROPHIES } from "../lib/trophies";
import { MEME_CARDS, getOwnedCards } from "../lib/memeCards";
import { getMusicVolume, getSfxVolume, setMusicVolume, setSfxVolume } from "../lib/audioManager";

function Section({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-secondary/50 text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
      >
        {title}
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && <div className="p-3 flex flex-col gap-2">{children}</div>}
    </div>
  );
}

export default function AdminPanel({ onClose }) {
  // Aura
  const [auraInput, setAuraInput] = useState(String(getAura()));
  // XP
  const [xpInput, setXpInput] = useState(String(getTotalXp()));
  // Cards
  const [ownedCards, setOwnedCards] = useState(() => getOwnedCards());
  // Audio
  const [musicVol, setMusicVolState] = useState(getMusicVolume);
  const [sfxVol, setSfxVolState] = useState(getSfxVolume);

  const applyAndReload = (fn, msg) => {
    fn();
    alert(msg);
    window.location.reload();
  };

  // ── Aura ──
  const applyAura = () => {
    const val = parseInt(auraInput, 10);
    if (isNaN(val) || val < 0) { alert("Valor inválido!"); return; }
    applyAndReload(() => setAura(val), `✨ Aura definida para ${val.toLocaleString("pt-BR")}!`);
  };

  // ── XP ──
  const applyXp = () => {
    const target = parseInt(xpInput, 10);
    if (isNaN(target) || target < 0) { alert("Valor inválido!"); return; }
    const current = getTotalXp();
    const diff = target - current;
    applyAndReload(() => { if (diff > 0) addTotalXp(diff); else addTotalXp(diff); }, `⚡ XP definido para ${target.toLocaleString("pt-BR")}!`);
  };

  const setXpRaw = (val) => {
    // We write directly since there's no setTotalXp exported — use localStorage
    const key = Object.keys(localStorage).find((k) => k.includes("nuaura_total_xp")) || "nuaura_total_xp";
    localStorage.setItem(key, String(val));
  };

  const applyXpDirect = () => {
    const target = parseInt(xpInput, 10);
    if (isNaN(target) || target < 0) { alert("Valor inválido!"); return; }
    applyAndReload(() => setXpRaw(target), `⚡ XP definido para ${target.toLocaleString("pt-BR")}!`);
  };

  // ── Cards ──
  const toggleCard = (id) => {
    setOwnedCards((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const applyCards = () => {
    const counts = {};
    ownedCards.forEach((id) => { counts[id] = 1; });
    applyAndReload(() => {
      localStorage.setItem("nuaura_meme_cards", JSON.stringify(ownedCards));
      localStorage.setItem("nuaura_meme_cards_counts", JSON.stringify(counts));
    }, `🃏 ${ownedCards.length} cartas salvas!`);
  };

  const selectAllCards = () => setOwnedCards(MEME_CARDS.map((c) => c.id));
  const clearAllCards = () => setOwnedCards([]);

  // ── Achievements ──
  const unlockAllAchievements = () => {
    applyAndReload(
      () => localStorage.setItem("nuaura_achievements", JSON.stringify(ACHIEVEMENTS.map((a) => a.id))),
      `🏅 ${ACHIEVEMENTS.length} conquistas desbloqueadas!`
    );
  };
  const resetAchievements = () => {
    applyAndReload(() => localStorage.removeItem("nuaura_achievements"), "🏅 Conquistas resetadas!");
  };

  // ── Trophies ──
  const unlockAllTrophies = () => {
    applyAndReload(
      () => localStorage.setItem("nuaura_trophies", JSON.stringify(TROPHIES.map((t) => t.id))),
      `🏆 ${TROPHIES.length} troféus desbloqueados!`
    );
  };
  const resetTrophies = () => {
    applyAndReload(() => localStorage.removeItem("nuaura_trophies"), "🏆 Troféus resetados!");
  };

  // ── Audio ──
  const handleMusicVol = (e) => { const v = parseFloat(e.target.value); setMusicVolState(v); setMusicVolume(v); };
  const handleSfxVol = (e) => { const v = parseFloat(e.target.value); setSfxVolState(v); setSfxVolume(v); };

  const rarityColor = { comum: "text-slate-300", incomum: "text-green-400", raro: "text-blue-400", épico: "text-purple-400", lendário: "text-yellow-400" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-20 right-4 z-50 w-72 max-h-[80vh] overflow-y-auto bg-card border border-primary/40 rounded-2xl shadow-2xl flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-card z-10">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-primary" />
          <span className="text-sm font-black text-primary uppercase tracking-wider">Painel Admin</span>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col gap-3 p-3">

        {/* AURA */}
        <Section title="✨ Aura" defaultOpen>
          <div className="flex gap-2">
            <input
              type="number"
              value={auraInput}
              onChange={(e) => setAuraInput(e.target.value)}
              className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-bold text-foreground focus:outline-none focus:border-primary"
              min="0"
            />
            <button
              onClick={applyAura}
              className="px-3 py-1.5 bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-black rounded-lg hover:bg-amber-500/30 transition-all"
            >
              Aplicar
            </button>
          </div>
          <div className="flex gap-1.5">
            {[1000, 10000, 99999].map((v) => (
              <button key={v} onClick={() => setAuraInput(String(v))}
                className="flex-1 text-[10px] font-bold bg-secondary rounded-lg py-1 hover:bg-secondary/80 transition-all text-muted-foreground">
                {v >= 1000 ? `${v / 1000}k` : v}
              </button>
            ))}
            <button onClick={() => setAuraInput("999999")}
              className="flex-1 text-[10px] font-bold bg-amber-500/10 border border-amber-500/20 rounded-lg py-1 text-amber-400 hover:bg-amber-500/20 transition-all">
              ∞
            </button>
          </div>
        </Section>

        {/* XP */}
        <Section title="⚡ XP Total" defaultOpen>
          <div className="flex gap-2">
            <input
              type="number"
              value={xpInput}
              onChange={(e) => setXpInput(e.target.value)}
              className="flex-1 bg-background border border-border rounded-lg px-3 py-1.5 text-sm font-bold text-foreground focus:outline-none focus:border-primary"
              min="0"
            />
            <button
              onClick={applyXpDirect}
              className="px-3 py-1.5 bg-green-500/20 border border-green-500/40 text-green-400 text-xs font-black rounded-lg hover:bg-green-500/30 transition-all"
            >
              Aplicar
            </button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {[500, 1500, 7000, 20000, 100000].map((v) => (
              <button key={v} onClick={() => setXpInput(String(v))}
                className="text-[10px] font-bold bg-secondary rounded-lg px-2 py-1 hover:bg-secondary/80 transition-all text-muted-foreground">
                Nv {[1,2,3,4,5,6,7,8,9,10][[500,1500,3500,7000,12000,20000,35000,60000,100000].indexOf(v)] !== undefined ? "" : ""}
                {v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
              </button>
            ))}
          </div>
        </Section>

        {/* CARTAS */}
        <Section title="🃏 Cartas">
          <div className="flex gap-2 mb-1">
            <button onClick={selectAllCards} className="flex-1 text-[10px] font-bold py-1.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded-lg hover:bg-purple-500/20 transition-all">
              Todas
            </button>
            <button onClick={clearAllCards} className="flex-1 text-[10px] font-bold py-1.5 bg-secondary border border-border text-muted-foreground rounded-lg hover:bg-secondary/80 transition-all">
              Nenhuma
            </button>
            <button onClick={applyCards} className="flex-1 text-[10px] font-bold py-1.5 bg-green-500/20 border border-green-500/40 text-green-400 rounded-lg hover:bg-green-500/30 transition-all">
              Salvar
            </button>
          </div>
          <div className="flex flex-col gap-1 max-h-48 overflow-y-auto pr-1">
            {MEME_CARDS.map((card) => {
              const has = ownedCards.includes(card.id);
              return (
                <button
                  key={card.id}
                  onClick={() => toggleCard(card.id)}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg border text-left transition-all ${
                    has ? "bg-primary/10 border-primary/40" : "bg-background border-border opacity-50"
                  }`}
                >
                  <span className="text-sm">{card.emoji}</span>
                  <span className="text-xs font-bold flex-1 leading-tight">{card.name}</span>
                  <span className={`text-[9px] font-black ${rarityColor[card.rarity]}`}>{card.rarity}</span>
                  {has && <Check className="w-3 h-3 text-primary" />}
                </button>
              );
            })}
          </div>
        </Section>

        {/* CONQUISTAS */}
        <Section title="🏅 Conquistas">
          <div className="flex gap-2">
            <button onClick={unlockAllAchievements} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold rounded-lg hover:bg-blue-500/20 transition-all">
              <Award className="w-3.5 h-3.5" /> Desbloquear Todas
            </button>
            <button onClick={resetAchievements} className="px-3 py-2 bg-secondary border border-border text-muted-foreground rounded-lg hover:bg-secondary/80 transition-all">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </Section>

        {/* TROFÉUS */}
        <Section title="🏆 Troféus">
          <div className="flex gap-2">
            <button onClick={unlockAllTrophies} className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold rounded-lg hover:bg-rose-500/20 transition-all">
              <Trophy className="w-3.5 h-3.5" /> Desbloquear Todos
            </button>
            <button onClick={resetTrophies} className="px-3 py-2 bg-secondary border border-border text-muted-foreground rounded-lg hover:bg-secondary/80 transition-all">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </Section>

        {/* ÁUDIO */}
        <Section title="🔊 Volumes">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold flex items-center gap-1"><Music className="w-3 h-3" /> Música</span>
              <span className="text-xs text-muted-foreground">{Math.round(musicVol * 100)}%</span>
            </div>
            <input type="range" min="0" max="1" step="0.01" value={musicVol} onChange={handleMusicVol}
              className="w-full h-1.5 rounded-full accent-primary cursor-pointer" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold flex items-center gap-1"><Volume2 className="w-3 h-3" /> Sons</span>
              <span className="text-xs text-muted-foreground">{Math.round(sfxVol * 100)}%</span>
            </div>
            <input type="range" min="0" max="1" step="0.01" value={sfxVol} onChange={handleSfxVol}
              className="w-full h-1.5 rounded-full accent-primary cursor-pointer" />
          </div>
        </Section>

      </div>
    </motion.div>
  );
}