import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRightLeft, Check, Clock, Loader2 } from "lucide-react";
import { MEME_CARDS, RARITY_CONFIG, getOwnedCards, addCard } from "../lib/memeCards";
import { base44 } from "@/api/base44Client";

function CardGrid({ cards, selected, onSelect, label }) {
  return (
    <div>
      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">{label}</p>
      <div className="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
        {cards.map((c) => {
          const cfg = RARITY_CONFIG[c.rarity];
          const isSelected = selected?.id === c.id;
          return (
            <button
              key={c.id}
              onClick={() => onSelect(isSelected ? null : c)}
              className={`border rounded-xl p-2 flex flex-col items-center gap-1 transition-all text-center
                ${isSelected
                  ? "border-primary bg-primary/15 scale-105 shadow-lg shadow-primary/20"
                  : `${cfg.bg} bg-secondary hover:border-opacity-80`
                }`}
            >
              <span className="text-2xl">{c.emoji}</span>
              <p className="text-[10px] font-bold leading-tight">{c.name}</p>
              <span className={`text-[9px] font-black uppercase ${cfg.color}`}>{cfg.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function CardTradeModal({ friend, myEmail, onClose }) {
  const [step, setStep] = useState("offer"); // offer | want | confirm | loading | done
  const [myOffer, setMyOffer] = useState(null);
  const [wantedCard, setWantedCard] = useState(null);
  const [friendCards, setFriendCards] = useState([]);
  const [loadingFriend, setLoadingFriend] = useState(false);
  const [pendingTrades, setPendingTrades] = useState([]);
  const [loadingTrades, setLoadingTrades] = useState(false);

  const myOwned = getOwnedCards();
  const myCards = MEME_CARDS.filter((c) => myOwned.includes(c.id));

  useEffect(() => {
    loadFriendCards();
    loadPendingTrades();
  }, []);

  const loadFriendCards = async () => {
    setLoadingFriend(true);
    // Friend's cards are stored on their PlayerProfile as owned_cards (we sync from localStorage)
    // We fetch via PlayerProfile owned_cards field if available, else show all unlocked by level
    try {
      const profiles = await base44.entities.PlayerProfile.filter({ user_email: friend.user_email });
      const profile = profiles[0];
      const owned = profile?.owned_cards || [];
      if (owned.length > 0) {
        setFriendCards(MEME_CARDS.filter((c) => owned.includes(c.id)));
      } else {
        // Fallback: show cards available up to their level
        const level = profile?.bp_level || 1;
        setFriendCards(MEME_CARDS.filter((c) => c.level <= level));
      }
    } catch {
      setFriendCards([]);
    }
    setLoadingFriend(false);
  };

  const loadPendingTrades = async () => {
    setLoadingTrades(true);
    try {
      const trades = await base44.entities.CardTrade.filter({ to_email: myEmail, status: "pending" });
      setPendingTrades(trades);
    } catch {
      setPendingTrades([]);
    }
    setLoadingTrades(false);
  };

  const sendTrade = async () => {
    if (!myOffer || !wantedCard) return;
    setStep("loading");
    await base44.entities.CardTrade.create({
      from_email: myEmail,
      to_email: friend.user_email,
      offered_card_id: myOffer.id,
      wanted_card_id: wantedCard.id,
      status: "pending",
    });
    setStep("done");
  };

  const acceptTrade = async (trade) => {
    const offered = MEME_CARDS.find((c) => c.id === trade.offered_card_id);
    const wanted = MEME_CARDS.find((c) => c.id === trade.wanted_card_id);
    if (!offered || !wanted) return;
    // Give me the offered card
    addCard(offered.id);
    await base44.entities.CardTrade.update(trade.id, { status: "accepted" });
    await loadPendingTrades();
  };

  const rejectTrade = async (trade) => {
    await base44.entities.CardTrade.update(trade.id, { status: "rejected" });
    await loadPendingTrades();
  };

  const getCard = (id) => MEME_CARDS.find((c) => c.id === id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="bg-card border border-border rounded-3xl w-full max-w-sm p-5 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-primary" />
            <div>
              <p className="font-black">Negociar Cartas</p>
              <p className="text-xs text-muted-foreground">com {friend.display_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-secondary rounded-xl transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pending incoming trades */}
        {pendingTrades.length > 0 && (
          <div className="mb-5">
            <p className="text-xs font-bold text-yellow-400 uppercase tracking-widest mb-2 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Propostas recebidas
            </p>
            <div className="space-y-2">
              {pendingTrades.map((t) => {
                const offered = getCard(t.offered_card_id);
                const wanted = getCard(t.wanted_card_id);
                if (!offered || !wanted) return null;
                const offerCfg = RARITY_CONFIG[offered.rarity];
                const wantCfg = RARITY_CONFIG[wanted.rarity];
                return (
                  <div key={t.id} className="bg-secondary rounded-2xl p-3">
                    <p className="text-[10px] text-muted-foreground mb-2">{t.from_email}</p>
                    <div className="flex items-center gap-2 justify-center mb-3">
                      <div className={`border ${offerCfg.bg} rounded-xl p-2 text-center flex-1`}>
                        <span className="text-xl">{offered.emoji}</span>
                        <p className="text-[10px] font-bold mt-1">{offered.name}</p>
                        <span className={`text-[9px] font-black ${offerCfg.color}`}>{offerCfg.label}</span>
                        <p className="text-[9px] text-muted-foreground mt-0.5">Oferece</p>
                      </div>
                      <ArrowRightLeft className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      <div className={`border ${wantCfg.bg} rounded-xl p-2 text-center flex-1`}>
                        <span className="text-xl">{wanted.emoji}</span>
                        <p className="text-[10px] font-bold mt-1">{wanted.name}</p>
                        <span className={`text-[9px] font-black ${wantCfg.color}`}>{wantCfg.label}</span>
                        <p className="text-[9px] text-muted-foreground mt-0.5">Quer</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => acceptTrade(t)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 bg-green-500/20 text-green-400 rounded-xl text-xs font-bold hover:bg-green-500/30 transition-colors">
                        <Check className="w-3 h-3" /> Aceitar
                      </button>
                      <button onClick={() => rejectTrade(t)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 bg-destructive/20 text-destructive rounded-xl text-xs font-bold hover:bg-destructive/30 transition-colors">
                        <X className="w-3 h-3" /> Recusar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-border my-4" />
          </div>
        )}

        {/* Send new trade */}
        {step === "offer" && (
          <div className="space-y-4">
            <CardGrid
              cards={myCards}
              selected={myOffer}
              onSelect={setMyOffer}
              label="Sua carta para oferecer"
            />
            {myCards.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-4">Você ainda não tem cartas. Suba de nível para ganhar!</p>
            )}
            <button
              disabled={!myOffer}
              onClick={() => setStep("want")}
              className="w-full py-3 bg-primary text-primary-foreground rounded-2xl font-bold text-sm disabled:opacity-40 transition-opacity"
            >
              Próximo: Escolher o que quer →
            </button>
          </div>
        )}

        {step === "want" && (
          <div className="space-y-4">
            {/* Summary of offer */}
            <div className="flex items-center gap-2 bg-secondary rounded-xl p-3">
              <span className="text-xl">{myOffer?.emoji}</span>
              <div className="flex-1">
                <p className="text-xs font-bold">{myOffer?.name}</p>
                <span className={`text-[10px] font-black ${RARITY_CONFIG[myOffer?.rarity]?.color}`}>{RARITY_CONFIG[myOffer?.rarity]?.label}</span>
              </div>
              <ArrowRightLeft className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">você quer...</p>
            </div>

            {loadingFriend ? (
              <div className="flex justify-center py-6"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : (
              <CardGrid
                cards={friendCards}
                selected={wantedCard}
                onSelect={setWantedCard}
                label={`Cartas de ${friend.display_name}`}
              />
            )}
            {!loadingFriend && friendCards.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-2">Amigo sem cartas disponíveis.</p>
            )}

            <div className="flex gap-2">
              <button onClick={() => setStep("offer")}
                className="flex-1 py-3 bg-secondary text-foreground rounded-2xl font-bold text-sm hover:bg-border transition-colors">
                ← Voltar
              </button>
              <button
                disabled={!wantedCard}
                onClick={sendTrade}
                className="flex-1 py-3 bg-primary text-primary-foreground rounded-2xl font-bold text-sm disabled:opacity-40 transition-opacity"
              >
                Enviar Proposta
              </button>
            </div>
          </div>
        )}

        {step === "loading" && (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Enviando proposta...</p>
          </div>
        )}

        {step === "done" && (
          <div className="flex flex-col items-center justify-center py-8 gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-400" />
            </div>
            <div>
              <p className="font-black text-lg">Proposta Enviada!</p>
              <p className="text-sm text-muted-foreground mt-1">
                {friend.display_name} receberá a notificação para aceitar ou recusar.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-secondary rounded-2xl p-4 w-full">
              <div className="flex-1 text-center">
                <span className="text-2xl">{myOffer?.emoji}</span>
                <p className="text-[10px] font-bold mt-1">{myOffer?.name}</p>
                <p className="text-[9px] text-muted-foreground">Você oferece</p>
              </div>
              <ArrowRightLeft className="w-5 h-5 text-muted-foreground" />
              <div className="flex-1 text-center">
                <span className="text-2xl">{wantedCard?.emoji}</span>
                <p className="text-[10px] font-bold mt-1">{wantedCard?.name}</p>
                <p className="text-[9px] text-muted-foreground">Você quer</p>
              </div>
            </div>
            <button onClick={onClose}
              className="w-full py-3 bg-primary text-primary-foreground rounded-2xl font-bold text-sm">
              Fechar
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}