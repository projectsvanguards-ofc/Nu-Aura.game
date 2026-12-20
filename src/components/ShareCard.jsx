import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Download, X, Share2, Camera } from "lucide-react";
import html2canvas from "html2canvas";
import { getAura, getEquipped } from "../lib/auraStore";
import { getTotalXp, getLevelInfo } from "../lib/xpSystem";
import { getOwnedCards, MEME_CARDS } from "../lib/memeCards";
import { getUnlocked, ACHIEVEMENTS } from "../lib/achievements";
import { SHOP_ITEMS, BORDER_ITEMS, COPA_ITEMS } from "../lib/shopItems";
import { DAILY_ITEMS } from "./DailyItem";
import { ALL_LIMITED } from "./LimitedItems";

const ALL_ITEMS = [...SHOP_ITEMS, ...BORDER_ITEMS, ...COPA_ITEMS, ...DAILY_ITEMS, ...ALL_LIMITED];

// Explicit hex gradients per level (html2canvas-friendly)
const LEVEL_GRADIENTS = {
  1: ["#64748b", "#94a3b8"],
  2: ["#2563eb", "#06b6d4"],
  3: ["#16a34a", "#10b981"],
  4: ["#0d9488", "#22d3ee"],
  5: ["#7c3aed", "#a855f7"],
  6: ["#eab308", "#fbbf24"],
  7: ["#f97316", "#ef4444"],
  8: ["#db2777", "#f43f5e"],
  9: ["#6366f1", "#a78bfa"],
  10: ["#facc15", "#fef3c7"],
};

export default function ShareCard({ onClose }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const aura = getAura();
  const equipped = getEquipped();
  const xp = getTotalXp();
  const { current } = getLevelInfo(xp);
  const cardsOwned = getOwnedCards().length;
  const totalCards = MEME_CARDS.length;
  const achCount = ACHIEVEMENTS.filter((a) => getUnlocked().includes(a.id)).length;

  const avatar = ALL_ITEMS.find((i) => i.id === equipped?.avatar);
  const title = ALL_ITEMS.find((i) => i.id === equipped?.title);
  const border = ALL_ITEMS.find((i) => i.id === equipped?.border);
  const [c1, c2] = LEVEL_GRADIENTS[current.level] || LEVEL_GRADIENTS[1];

  const capture = async () => {
    if (!cardRef.current) return null;
    return html2canvas(cardRef.current, { backgroundColor: "#0d0a14", scale: 2, useCORS: true });
  };

  const handleDownload = async () => {
    setBusy(true);
    try {
      const canvas = await capture();
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "nuaura-card.png";
      a.click();
    } catch (e) { console.error(e); }
    setBusy(false);
  };

  const handleShare = async () => {
    setBusy(true);
    try {
      const canvas = await capture();
      const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      const file = new File([blob], "nuaura-card.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Meu Card NuAura", text: "Olha meu card no NuAura! 🔮✨" });
      } else {
        handleDownload();
      }
    } catch (e) { console.error(e); }
    setBusy(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, y: 30 }}
        className="flex flex-col items-center gap-4 max-w-sm w-full"
      >
        {/* The shareable card — explicit colors for html2canvas */}
        <div
          ref={cardRef}
          style={{
            background: `linear-gradient(135deg, ${c1}, ${c2})`,
            borderRadius: 24,
            padding: 24,
            width: "100%",
            color: "#fff",
            fontFamily: "Inter, sans-serif",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Background glow */}
          <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, borderRadius: "50%", background: "rgba(255,255,255,0.12)" }} />
          <div style={{ position: "absolute", bottom: -60, left: -30, width: 140, height: 140, borderRadius: "50%", background: "rgba(0,0,0,0.15)" }} />

          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 16, position: "relative" }}>
            <span style={{ fontSize: 18 }}>🔮</span>
            <span style={{ fontWeight: 900, fontSize: 16, letterSpacing: 1 }}>NuAura</span>
            <span style={{ marginLeft: "auto", fontSize: 10, opacity: 0.8, fontWeight: 600 }}>CARD DE TREINADOR</span>
          </div>

          {/* Avatar */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, position: "relative", marginBottom: 20 }}>
            <div style={{
              fontSize: 52,
              width: 76,
              height: 76,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(0,0,0,0.25)",
              border: border ? "4px solid #fde68a" : "none",
              boxShadow: border ? "0 0 18px rgba(253,230,138,0.8)" : "none",
            }}>
              {avatar?.emoji || "🗿"}
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.1 }}>
                {current.emoji} {current.title}
              </div>
              <div style={{ fontSize: 13, opacity: 0.9, marginTop: 4 }}>
                Nível {current.level} {title ? `• ${title.emoji} ${title.name}` : ""}
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, position: "relative" }}>
            {[
              { label: "Aura", value: aura.toLocaleString("pt-BR"), emoji: "✨" },
              { label: "XP", value: xp.toLocaleString("pt-BR"), emoji: "⚡" },
              { label: "Cartas", value: `${cardsOwned}/${totalCards}`, emoji: "🃏" },
            ].map((s) => (
              <div key={s.label} style={{ background: "rgba(0,0,0,0.25)", borderRadius: 12, padding: "10px 6px", textAlign: "center" }}>
                <div style={{ fontSize: 16 }}>{s.emoji}</div>
                <div style={{ fontSize: 15, fontWeight: 900, marginTop: 2 }}>{s.value}</div>
                <div style={{ fontSize: 9, opacity: 0.8, textTransform: "uppercase", letterSpacing: 0.5 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16, position: "relative" }}>
            <span style={{ fontSize: 10, opacity: 0.85 }}>🏆 {achCount} conquistas</span>
            <span style={{ fontSize: 10, opacity: 0.7 }}>nuaura.app</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 w-full">
          <button
            onClick={handleShare}
            disabled={busy}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Share2 className="w-4 h-4" />
            {busy ? "Gerando..." : "Compartilhar"}
          </button>
          <button
            onClick={handleDownload}
            disabled={busy}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-secondary text-foreground font-bold text-sm hover:bg-border transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="flex items-center justify-center px-4 py-3 rounded-2xl bg-destructive/10 text-destructive font-bold text-sm hover:bg-destructive/20 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Camera className="w-3 h-3" /> Baixe e poste nos stories! 📸
        </p>
      </motion.div>
    </motion.div>
  );
}