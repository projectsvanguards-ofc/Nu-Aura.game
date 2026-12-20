import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, RefreshCw, Plus, X, Tag, ArrowLeftRight, CheckCircle, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { MEME_CARDS, RARITY_CONFIG, getDuplicateCards, getOwnedCards } from "../lib/memeCards";
import { getAura, spendAura, addAura } from "../lib/auraStore";

function CardBadge({ cardId, size = "sm" }) {
  const card = MEME_CARDS.find((c) => c.id === cardId);
  if (!card) return null;
  const cfg = RARITY_CONFIG[card.rarity];
  return (
    <div className={`flex items-center gap-1.5 rounded-xl border ${cfg.bg} bg-card px-2 py-1`}>
      <span className={size === "lg" ? "text-2xl" : "text-base"}>{card.emoji}</span>
      <div>
        <p className={`font-bold ${size === "lg" ? "text-sm" : "text-xs"} leading-tight`}>{card.name}</p>
        <p className={`text-[10px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
      </div>
    </div>
  );
}

function ListCardModal({ user, onClose, onListed }) {
  const duplicates = getDuplicateCards();
  const [selectedCard, setSelectedCard] = useState(null);
  const [type, setType] = useState("venda");
  const [price, setPrice] = useState(100);
  const [wantedCard, setWantedCard] = useState(null);
  const [loading, setLoading] = useState(false);

  const ownedIds = getOwnedCards();

  const handleSubmit = async () => {
    if (!selectedCard) return;
    setLoading(true);
    await base44.entities.CardMarket.create({
      seller_email: user.email,
      seller_name: user.full_name || "Jogador",
      card_id: selectedCard,
      type,
      price: type === "venda" ? price : 0,
      wanted_card_id: type === "troca" ? wantedCard : null,
      status: "ativo",
    });
    setLoading(false);
    onListed();
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 flex items-end justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 300 }}
        animate={{ y: 0 }}
        exit={{ y: 300 }}
        transition={{ type: "spring", damping: 28 }}
        className="w-full max-w-md bg-card border-t border-border rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-lg">Listar carta no mercado</h3>
          <button onClick={onClose} className="p-2 rounded-xl bg-secondary"><X className="w-4 h-4" /></button>
        </div>

        {duplicates.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">🃏</p>
            <p className="text-muted-foreground text-sm">Você não tem cartas repetidas para listar.</p>
            <p className="text-xs text-muted-foreground mt-1">Suba de nível para ganhar mais cartas!</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-muted-foreground mb-3">Escolha uma carta repetida para listar:</p>
            <div className="grid grid-cols-2 gap-2 mb-5">
              {duplicates.map(({ id, extras }) => {
                const card = MEME_CARDS.find((c) => c.id === id);
                if (!card) return null;
                const cfg = RARITY_CONFIG[card.rarity];
                return (
                  <button
                    key={id}
                    onClick={() => setSelectedCard(id)}
                    className={`relative rounded-xl border-2 p-3 text-left transition-all ${
                      selectedCard === id ? `${cfg.bg} border-primary` : "border-border bg-secondary"
                    }`}
                  >
                    <div className="text-2xl mb-1">{card.emoji}</div>
                    <p className="text-xs font-bold leading-tight">{card.name}</p>
                    <p className={`text-[10px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
                    <span className="absolute top-2 right-2 bg-primary/20 text-primary text-[10px] font-black px-1.5 py-0.5 rounded-full">
                      +{extras} extra{extras > 1 ? "s" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 mb-5">
              {["venda", "troca"].map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    type === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {t === "venda" ? <><Tag className="w-4 h-4" /> Venda</> : <><ArrowLeftRight className="w-4 h-4" /> Troca</>}
                </button>
              ))}
            </div>

            {type === "venda" && (
              <div className="mb-5">
                <label className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2 block">Preço em Aura ✨</label>
                <div className="flex gap-2">
                  {[50, 100, 200, 500].map((p) => (
                    <button key={p} onClick={() => setPrice(p)}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${price === p ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                      {p}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="mt-2 w-full bg-secondary border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary"
                  min={1}
                />
              </div>
            )}

            {type === "troca" && (
              <div className="mb-5">
                <label className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-2 block">Quero receber em troca:</label>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                  {MEME_CARDS.filter((c) => !ownedIds.includes(c.id)).map((card) => {
                    const cfg = RARITY_CONFIG[card.rarity];
                    return (
                      <button
                        key={card.id}
                        onClick={() => setWantedCard(card.id)}
                        className={`rounded-xl border p-2 text-center transition-all ${
                          wantedCard === card.id ? "border-primary bg-primary/10" : "border-border bg-secondary"
                        }`}
                      >
                        <div className="text-2xl">{card.emoji}</div>
                        <p className="text-[10px] font-bold leading-tight mt-0.5">{card.name}</p>
                        <p className={`text-[9px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
                      </button>
                    );
                  })}
                </div>
                {MEME_CARDS.filter((c) => !ownedIds.includes(c.id)).length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">Você já possui todas as cartas!</p>
                )}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!selectedCard || loading || (type === "troca" && !wantedCard)}
              className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-black text-sm disabled:opacity-40 transition-all"
            >
              {loading ? "Listando..." : "Publicar no Mercado"}
            </button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function CardMarketplace({ user }) {
  const [listings, setListings] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("mercado");
  const [showModal, setShowModal] = useState(false);
  const [aura, setAura] = useState(getAura());

  const loadListings = async () => {
    setLoading(true);
    const all = await base44.entities.CardMarket.filter({ status: "ativo" });
    setListings(all.filter((l) => l.seller_email !== user?.email));
    setMyListings(all.filter((l) => l.seller_email === user?.email));
    setLoading(false);
  };

  useEffect(() => { if (user) loadListings(); }, [user]);

  const handleBuy = async (listing) => {
    if (aura < listing.price) return alert("Aura insuficiente!");
    spendAura(listing.price);
    setAura(getAura());
    await base44.entities.CardMarket.update(listing.id, { status: "vendido" });
    loadListings();
  };

  const handleCancel = async (listing) => {
    await base44.entities.CardMarket.update(listing.id, { status: "cancelado" });
    loadListings();
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex border-b border-border">
        {[{ id: "mercado", label: "🏪 Mercado" }, { id: "minhas", label: "📦 Minhas Listagens" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2.5 text-sm font-bold transition-colors ${tab === t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "mercado" && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{listings.length} ofertas disponíveis</p>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-bold px-3 py-2 rounded-xl">
              <Plus className="w-3.5 h-3.5" /> Listar carta
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8 text-muted-foreground text-sm">Carregando...</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🏪</p>
              <p className="text-muted-foreground text-sm">Nenhuma oferta no momento.</p>
              <p className="text-xs text-muted-foreground mt-1">Seja o primeiro a listar uma carta!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {listings.map((l) => {
                const card = MEME_CARDS.find((c) => c.id === l.card_id);
                const cfg = card ? RARITY_CONFIG[card.rarity] : null;
                if (!card || !cfg) return null;
                const canAfford = aura >= l.price;
                return (
                  <motion.div key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl border-2 ${cfg.bg} flex items-center justify-center text-2xl shrink-0`}>
                      {card.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm">{card.name}</p>
                      <p className={`text-[10px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">por {l.seller_name}</p>
                    </div>
                    <div className="text-right shrink-0">
                      {l.type === "venda" ? (
                        <>
                          <p className="text-sm font-black text-yellow-400">{l.price} ✨</p>
                          <button onClick={() => handleBuy(l)}
                            disabled={!canAfford}
                            className={`mt-1 text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                              canAfford ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary text-muted-foreground opacity-50"
                            }`}>
                            Comprar
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
                            <ArrowLeftRight className="w-3 h-3" /> Troca
                          </div>
                          {l.wanted_card_id && <CardBadge cardId={l.wanted_card_id} />}
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === "minhas" && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">{myListings.length} listagem(s) ativa(s)</p>
            <button onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-bold px-3 py-2 rounded-xl">
              <Plus className="w-3.5 h-3.5" /> Nova listagem
            </button>
          </div>
          {myListings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">📦</p>
              <p className="text-muted-foreground text-sm">Você não tem listagens ativas.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myListings.map((l) => {
                const card = MEME_CARDS.find((c) => c.id === l.card_id);
                const cfg = card ? RARITY_CONFIG[card.rarity] : null;
                if (!card || !cfg) return null;
                return (
                  <motion.div key={l.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl border-2 ${cfg.bg} flex items-center justify-center text-2xl shrink-0`}>
                      {card.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm">{card.name}</p>
                      <p className={`text-[10px] font-black uppercase ${cfg.color}`}>{cfg.label}</p>
                      {l.type === "venda"
                        ? <p className="text-xs text-yellow-400 font-bold mt-0.5">Venda: {l.price} ✨</p>
                        : <p className="text-xs text-blue-400 font-bold mt-0.5">Troca por: {MEME_CARDS.find(c => c.id === l.wanted_card_id)?.name || "?"}</p>
                      }
                    </div>
                    <button onClick={() => handleCancel(l)}
                      className="p-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {showModal && user && (
          <ListCardModal user={user} onClose={() => setShowModal(false)} onListed={loadListings} />
        )}
      </AnimatePresence>
    </div>
  );
}