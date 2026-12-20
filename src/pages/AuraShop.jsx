import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Sparkles, ShoppingBag, CheckCircle2 } from "lucide-react";
import { SHOP_ITEMS, BORDER_ITEMS, COPA_ITEMS, SLOT_LABELS } from "../lib/shopItems";
import { getShopDiscount, getCurrentEvent } from "../lib/dynamicEvents";

const ALL_ITEMS = [...SHOP_ITEMS, ...BORDER_ITEMS, ...COPA_ITEMS];
import DailyItem from "../components/DailyItem";
import LimitedItems from "../components/LimitedItems";
import MysteryBox from "../components/MysteryBox";
import UpgradeShop from "../components/UpgradeShop";
import BattlePassSection from "../components/BattlePassSection";
import MemeCardCollection from "../components/MemeCardCollection";
import { getAura, spendAura, getOwned, addOwned, getEquipped, equip, unequip } from "../lib/auraStore";

export default function AuraShop() {
  const [aura, setAura] = useState(getAura());
  const [owned, setOwned] = useState(getOwned());
  const [equipped, setEquipped] = useState(getEquipped());
  const [activeSlot, setActiveSlot] = useState("avatar");
  const [toast, setToast] = useState(null);
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.initialTab || "shop");
  const [wonItem, setWonItem] = useState(null);
  const discount = getShopDiscount();
  const priceFor = (item) => Math.round(item.price * (1 - discount));

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleBuy = (item) => {
    if (owned.includes(item.id)) {
      // toggle equip
      if (equipped[item.slot] === item.id) {
        unequip(item.slot);
        setEquipped((prev) => { const n = { ...prev }; delete n[item.slot]; return n; });
        showToast(`${item.name} desequipado`);
      } else {
        equip(item.slot, item.id);
        setEquipped((prev) => ({ ...prev, [item.slot]: item.id }));
        showToast(`${item.name} equipado! ${item.emoji}`);
      }
      return;
    }

    if (aura < priceFor(item)) {
      showToast("Aura insuficiente 💀", "error");
      return;
    }

    spendAura(priceFor(item));
    addOwned(item.id);
    equip(item.slot, item.id);
    setAura(getAura());
    setOwned(getOwned());
    setEquipped((prev) => ({ ...prev, [item.slot]: item.id }));
    showToast(`${item.name} comprado! ${item.emoji}`);
  };

  const filteredItems = activeSlot === "copa"
    ? COPA_ITEMS
    : ALL_ITEMS.filter((i) => i.slot === activeSlot);

  const handleBoxBuy = (price, item, alreadyOwned) => {
    spendAura(price);
    setAura(getAura());
    setOwned(getOwned());
    setEquipped(prev => ({ ...prev, [item.slot]: item.id }));
    if (alreadyOwned) {
      showToast(`Já tinha ${item.name} — equipado! ${item.emoji}`);
    }
  };
  const slots = ["avatar", "title", "theme", "border", "copa"];
  const slotLabels = { ...SLOT_LABELS, copa: "⚽ Copa" };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <span className="font-black text-xl">Loja de Aura</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{aura.toLocaleString("pt-BR")}</span>
        </div>
      </header>

      {/* Tab switcher */}
      <div className="flex gap-2 px-6 pt-2 pb-0 overflow-x-auto scrollbar-hide">
        <button
          onClick={() => { setActiveTab("shop"); setWonItem(null); }}
          className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === "shop" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          🛒 Loja
        </button>
        <button
          onClick={() => { setActiveTab("boxes"); setWonItem(null); }}
          className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === "boxes" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          📦 Caixas
        </button>
        <button
          onClick={() => { setActiveTab("melhorias"); setWonItem(null); }}
          className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === "melhorias" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          ⚡ Melhorias
        </button>
        <button
          onClick={() => { setActiveTab("passe"); setWonItem(null); }}
          className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === "passe" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          ⭐ Passe
        </button>
        <button
          onClick={() => { setActiveTab("cartas"); setWonItem(null); }}
          className={`shrink-0 px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
            activeTab === "cartas" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
          }`}
        >
          🃏 Cartas
        </button>
      </div>

      {activeTab === "cartas" ? (
        <div className="pt-4 px-4 pb-24">
          <MemeCardCollection />
        </div>
      ) : activeTab === "melhorias" ? (
        <div className="pt-4">
          <UpgradeShop />
        </div>
      ) : activeTab === "passe" ? (
        <div className="pt-4">
          <BattlePassSection onAuraChange={setAura} />
        </div>
      ) : activeTab === "boxes" ? (
        <div className="mt-4">
          <MysteryBox
            aura={aura}
            onBuy={handleBoxBuy}
            onClose={() => { setActiveTab("shop"); setWonItem(null); }}
            wonItem={wonItem}
            setWonItem={setWonItem}
          />
        </div>
      ) : (
        <>
      {/* Daily Item */}
      <DailyItem aura={aura} owned={owned} equipped={equipped} onBuy={handleBuy} />
      {/* Limited Items */}
      <LimitedItems aura={aura} owned={owned} equipped={equipped} onBuy={handleBuy} />
      {/* Slot Tabs */}
      <div className="flex gap-2 px-6 py-4 overflow-x-auto">
        {slots.map((slot) => (
          <button
            key={slot}
            onClick={() => setActiveSlot(slot)}
            className={`px-5 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              activeSlot === slot
                ? slot === "copa"
                  ? "bg-gradient-to-r from-yellow-500 to-green-500 text-black"
                  : "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
{slotLabels[slot]}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="px-4 pb-24">
        <motion.div
          key={activeSlot}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl mx-auto"
        >
          {filteredItems.map((item, i) => {
            const isOwned = owned.includes(item.id);
            const isEquipped = equipped[item.slot] === item.id;
            const finalPrice = priceFor(item);
            const canAfford = aura >= finalPrice;
            const hasDiscount = discount > 0 && !isOwned;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`relative rounded-2xl border p-4 flex flex-col items-center text-center transition-all ${
                  isEquipped
                    ? "border-primary bg-primary/10"
                    : isOwned
                    ? "border-border/60 bg-card"
                    : "border-border bg-card"
                }`}
              >
                {isEquipped && (
                  <div className="absolute top-2 right-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                )}
                {isOwned && !isEquipped && (
                  <div className="absolute top-2 left-2">
                    <span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded-full">Seu</span>
                  </div>
                )}

                {item.slot === "theme" ? (
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${item.color} mb-3 flex items-center justify-center text-2xl`}>
                    {item.emoji}
                  </div>
                ) : item.slot === "border" ? (
                  <div className={`w-14 h-14 rounded-full mb-3 flex items-center justify-center text-2xl bg-card ${item.style}`}>
                    🗿
                  </div>
                ) : (
                  <div className="text-5xl mb-3">{item.emoji}</div>
                )}

                <h3 className="font-bold text-sm mb-1">{item.name}</h3>
                <p className="text-xs text-muted-foreground mb-3">{item.description}</p>

                {hasDiscount && (
                  <span className="absolute top-2 right-2 text-[10px] font-black bg-green-500 text-black px-2 py-0.5 rounded-full">
                    -{Math.round(discount * 100)}% OFF
                  </span>
                )}

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleBuy(item)}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition-all ${
                    isEquipped
                      ? "bg-primary/20 text-primary border border-primary/30"
                      : isOwned
                      ? "bg-secondary text-foreground"
                      : canAfford
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground cursor-not-allowed opacity-50"
                  }`}
                >
                  {isEquipped
                    ? "✓ Equipado"
                    : isOwned
                    ? "Equipar"
                    : hasDiscount
                    ? `✨ ${finalPrice.toLocaleString("pt-BR")}`
                    : `✨ ${item.price.toLocaleString("pt-BR")}`}
                </motion.button>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
        </>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-2xl text-sm font-semibold shadow-xl ${
              toast.type === "error"
                ? "bg-destructive text-destructive-foreground"
                : "bg-primary text-primary-foreground"
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}