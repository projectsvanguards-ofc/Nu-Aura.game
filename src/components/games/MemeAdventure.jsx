import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Swords, Shield, Heart, Zap, Sparkles, Gift, Skull, Lock } from "lucide-react";
import { MEME_CARDS, RARITY_CONFIG, getOwnedCards, getCardCounts, addCard } from "../../lib/memeCards";
import { getAura } from "../../lib/auraStore";

const CARD_POWER = { comum: 10, incomum: 25, raro: 50, épico: 100, lendário: 200 };

const STAGES = [
  {
    id: 1,
    name: "Floresta dos Memes",
    theme: "from-emerald-900 via-green-800 to-emerald-700",
    bg: "bg-emerald-950",
    border: "border-emerald-500/40",
    text: "text-emerald-300",
    boss: { emoji: "😤", name: "Rage Comic", hp: 80, atk: 6, quote: "FUUUUU... me derrote se puder!" },
    reward: 150,
    chestEmoji: "📦",
    requiredCards: 0,
  },
  {
    id: 2,
    name: "Calabouço do Dank",
    theme: "from-purple-900 via-violet-800 to-purple-700",
    bg: "bg-violet-950",
    border: "border-purple-500/40",
    text: "text-purple-300",
    boss: { emoji: "💀", name: "Dank Lord", hp: 200, atk: 10, quote: "Prepare-se para o void, jogador..." },
    reward: 350,
    chestEmoji: "🎁",
    requiredCards: 4,
  },
  {
    id: 3,
    name: "Templo Sigma",
    theme: "from-amber-900 via-yellow-800 to-amber-700",
    bg: "bg-amber-950",
    border: "border-amber-500/40",
    text: "text-amber-300",
    boss: { emoji: "🗿", name: "Guardião Sigma", hp: 400, atk: 18, quote: "🗿. (Tradução: você não passa.)" },
    reward: 700,
    chestEmoji: "🎁",
    requiredCards: 8,
  },
  {
    id: 4,
    name: "Reino da Aura Suprema",
    theme: "from-yellow-600 via-primary to-accent",
    bg: "bg-primary/10",
    border: "border-primary/50",
    text: "text-primary",
    boss: { emoji: "✨", name: "Deus da Aura", hp: 800, atk: 30, quote: "Poucos chegaram até aqui... Prove seu valor!" },
    reward: 1500,
    chestEmoji: "💎",
    requiredCards: 14,
  },
];

const CHEST_LOOT = [
  { type: "aura", emoji: "✨", label: "Bônus de Aura", min: 50, max: 300 },
  { type: "aura", emoji: "💎", label: "Aura Rara", min: 200, max: 600 },
  { type: "aura", emoji: "🌟", label: "Aura Lendária", min: 400, max: 1000 },
  { type: "card", emoji: "🃏", label: "Carta aleatória" },
];

function BossBattle({ stage, playerPower, onWin, onLose, onBack }) {
  const [bossHp, setBossHp] = useState(stage.boss.hp);
  const [playerHp, setPlayerHp] = useState(100);
  const [log, setLog] = useState([`⚔️ ${stage.boss.name} aparece! — "${stage.boss.quote}"`]);
  const [phase, setPhase] = useState("intro");
  const [selectedCard, setSelectedCard] = useState(null);
  const [canAttack, setCanAttack] = useState(false);
  const [playerCards, setPlayerCards] = useState([]);
  const [usedCards, setUsedCards] = useState(new Set());
  const logRef = useRef(null);

  const ownedIds = getOwnedCards();
  const counts = getCardCounts();
  const ownedCards = MEME_CARDS.filter((c) => ownedIds.includes(c.id));

  useEffect(() => {
    setPlayerCards(ownedCards.map((c) => ({ ...c, count: counts[c.id] || 1 })));
  }, []);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  useEffect(() => {
    if (bossHp <= 0 && phase !== "win") {
      setPhase("win");
      setLog((l) => [...l, `🎉 Você derrotou ${stage.boss.name}!`]);
      setTimeout(() => onWin(), 2000);
    }
  }, [bossHp]);

  useEffect(() => {
    if (playerHp <= 0 && phase !== "lose") {
      setPhase("lose");
      setLog((l) => [...l, `💀 Você foi derrotado por ${stage.boss.name}...`]);
      setTimeout(() => onLose(), 2000);
    }
  }, [playerHp]);

  const handleCardClick = (card) => {
    if (!canAttack || phase !== "playing" || usedCards.has(card.id)) return;
    setSelectedCard(card);
    const power = CARD_POWER[card.rarity] || 10;
    const crit = Math.random() < 0.15;
    const dmg = crit ? power * 2 : power;

    setLog((l) => [...l, `⚡ ${card.emoji} ${card.name} ataca! ${crit ? "💥 CRÍTICO!" : ""} — ${dmg} de dano`]);
    setBossHp((h) => Math.max(0, h - dmg));
    setCanAttack(false);

    const newUsed = new Set(usedCards);
    newUsed.add(card.id);
    setUsedCards(newUsed);

    // Boss counter-attack after delay
    setTimeout(() => {
      const bossAtk = stage.boss.atk + Math.floor(Math.random() * stage.boss.atk * 0.5);
      setLog((l) => [...l, `👊 ${stage.boss.emoji} ${stage.boss.name} contra-ataca! — ${bossAtk} de dano`]);
      setPlayerHp((h) => Math.max(0, h - bossAtk));
      setCanAttack(true);
    }, 1000);
  };

  const startBattle = () => {
    setPhase("playing");
    setCanAttack(true);
    setLog((l) => [...l, "🔥 A batalha começa! Escolha suas cartas para atacar!"]);
  };

  const allCardsUsed = usedCards.size >= playerCards.length;

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-5 h-5" /> Voltar às fases
      </button>

      {/* Battle arena */}
      <div className={`rounded-3xl ${stage.bg} border ${stage.border} p-6 mb-6 relative overflow-hidden`}>
        {/* Background particles */}
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <motion.div key={i}
              animate={{ y: [-20, -60, -20], x: Math.sin(i) * 30, opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
              className="absolute text-3xl"
              style={{ left: `${15 + i * 18}%`, top: `${30 + (i % 3) * 20}%` }}
            >✨</motion.div>
          ))}
        </div>

        {/* Boss */}
        <motion.div
          animate={phase === "playing" ? { scale: [1, 1.05, 1], rotate: [0, -2, 2, 0] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-center mb-4 relative z-10"
        >
          <motion.div
            animate={phase === "playing" && bossHp > 0 ? { y: [0, -8, 0] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-6xl mb-2"
          >
            {stage.boss.emoji}
          </motion.div>
          <h3 className="font-black text-xl text-white">{stage.boss.name}</h3>

          {/* Boss HP */}
          <div className="mt-2 bg-black/40 rounded-full h-3 overflow-hidden max-w-[200px] mx-auto">
            <motion.div
              animate={{ width: `${(bossHp / stage.boss.hp) * 100}%` }}
              className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full"
            />
          </div>
          <p className="text-xs text-white/60 mt-0.5">{Math.max(0, bossHp)} / {stage.boss.hp} HP</p>
        </motion.div>

        {/* Player */}
        <div className="text-center relative z-10">
          <p className="text-sm font-bold text-white/80">Você</p>
          <div className="mt-1 bg-black/40 rounded-full h-3 overflow-hidden max-w-[200px] mx-auto">
            <motion.div
              animate={{ width: `${Math.max(0, playerHp)}%` }}
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
            />
          </div>
          <p className="text-xs text-white/60 mt-0.5">{Math.max(0, playerHp)} / 100 HP</p>
        </div>
      </div>

      {/* Battle log */}
      <div
        ref={logRef}
        className="bg-card border border-border rounded-2xl p-3 h-32 overflow-y-auto mb-4"
      >
        <AnimatePresence>
          {log.slice(-6).map((msg, i) => (
            <motion.p
              key={log.length - i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xs text-muted-foreground py-0.5"
            >
              {msg}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>

      {/* Actions */}
      {phase === "intro" && (
        <motion.button
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          onClick={startBattle}
          className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-black text-sm hover:bg-primary/90 transition-all"
        >
          ⚔️ Iniciar Batalha!
        </motion.button>
      )}

      {phase === "playing" && (
        <>
          {allCardsUsed ? (
            <p className="text-sm text-yellow-400 text-center font-bold">
              ⏳ Aguardando o desfecho... Todas as cartas foram usadas!
            </p>
          ) : (
            <div>
              <p className="text-xs text-muted-foreground mb-3 text-center">
                {canAttack ? "Escolha uma carta para atacar!" : "⏳ Aguarde seu turno..."}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {playerCards.map((card) => {
                  const used = usedCards.has(card.id);
                  const cfg = RARITY_CONFIG[card.rarity];
                  return (
                    <motion.button
                      key={card.id}
                      whileHover={!used && canAttack ? { scale: 1.1 } : {}}
                      whileTap={!used && canAttack ? { scale: 0.95 } : {}}
                      onClick={() => handleCardClick(card)}
                      disabled={used || !canAttack}
                      className={`relative rounded-xl border-2 p-2 flex flex-col items-center transition-all ${
                        used ? "opacity-30 border-border grayscale" : `${cfg.bg} cursor-pointer`
                      }`}
                    >
                      <span className="text-2xl">{card.emoji}</span>
                      <span className="text-[9px] font-bold mt-0.5">{card.name}</span>
                      <span className={`text-[8px] font-black uppercase ${cfg.color}`}>{cfg.label}</span>
                      <span className="text-[9px] font-black text-yellow-400 mt-0.5">{CARD_POWER[card.rarity]}⚡</span>
                      {used && <span className="absolute inset-0 flex items-center justify-center text-lg">✓</span>}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {phase === "win" && (
        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
          <p className="text-4xl mb-2">🎉</p>
          <p className="font-black text-lg text-green-400">Vitória!</p>
          <p className="text-sm text-muted-foreground">Preparando recompensa...</p>
        </motion.div>
      )}

      {phase === "lose" && (
        <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
          <p className="text-4xl mb-2">💀</p>
          <p className="font-black text-lg text-red-400">Derrota!</p>
          <p className="text-sm text-muted-foreground">Volte mais forte com mais cartas!</p>
        </motion.div>
      )}
    </div>
  );
}

function ChestReveal({ stage, onClaim, onClose }) {
  const [opened, setOpened] = useState(false);
  const [loot, setLoot] = useState(null);

  const openChest = () => {
    setOpened(true);
    const roll = Math.random();
    let item;
    if (roll < 0.4) {
      item = { ...CHEST_LOOT[0], amount: Math.floor(Math.random() * 250 + 50) };
    } else if (roll < 0.7) {
      item = { ...CHEST_LOOT[1], amount: Math.floor(Math.random() * 400 + 200) };
    } else if (roll < 0.9) {
      item = { ...CHEST_LOOT[2], amount: Math.floor(Math.random() * 600 + 400) };
    } else {
      // Card reward
      const card = MEME_CARDS[Math.floor(Math.random() * MEME_CARDS.length)];
      item = { ...CHEST_LOOT[3], card };
    }
    setLoot(item);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20 }}
        className="bg-card border border-border rounded-3xl p-8 max-w-xs w-full mx-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {!opened ? (
          <>
            <motion.div
              animate={{ scale: [1, 1.1, 1], rotate: [0, -3, 3, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-7xl mb-4 cursor-pointer"
              onClick={openChest}
            >
              {stage.chestEmoji}
            </motion.div>
            <p className="font-black text-lg mb-1">Baú da {stage.name}!</p>
            <p className="text-sm text-muted-foreground mb-4">Toque para abrir</p>
            <button
              onClick={openChest}
              className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-all"
            >
              Abrir Baú
            </button>
          </>
        ) : loot && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", damping: 12 }}
              className="text-6xl mb-3"
            >
              {loot.emoji}
            </motion.div>
            <p className="font-black text-lg mb-1">{loot.label}</p>
            {loot.amount && (
              <p className="text-2xl font-black text-yellow-400 mb-3">+{loot.amount} ✨</p>
            )}
            {loot.card && (
              <div className="bg-secondary rounded-2xl p-3 mb-3">
                <p className="text-3xl mb-1">{loot.card.emoji}</p>
                <p className="font-bold text-sm">{loot.card.name}</p>
                <p className={`text-[10px] font-black uppercase ${RARITY_CONFIG[loot.card.rarity].color}`}>
                  {RARITY_CONFIG[loot.card.rarity].label}
                </p>
              </div>
            )}
            <button
              onClick={() => {
                if (loot.card) {
                  addCard(loot.card.id);
                }
                onClaim(loot);
              }}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-black text-sm hover:bg-primary/90 transition-all"
            >
              Coletar Recompensa!
            </button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function MemeAdventure({ onBack, onComplete }) {
  const [selectedStage, setSelectedStage] = useState(null);
  const [completedStages, setCompletedStages] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nuaura_adventure_completed") || "[]"); } catch { return []; }
  });
  const [showChest, setShowChest] = useState(false);
  const [chestReward, setChestReward] = useState(0);
  const ownedIds = getOwnedCards();

  const handleWin = () => {
    const stage = STAGES.find((s) => s.id === selectedStage);
    const reward = stage.reward + Math.floor(Math.random() * stage.reward * 0.5);
    setChestReward(reward);
    setShowChest(true);
  };

  const handleClaimChest = (loot) => {
    const totalAura = chestReward + (loot.amount || 0);
    const newCompleted = [...new Set([...completedStages, selectedStage.id])];
    localStorage.setItem("nuaura_adventure_completed", JSON.stringify(newCompleted));
    setCompletedStages(newCompleted);
    setShowChest(false);
    onComplete(totalAura);
    setSelectedStage(null);
  };

  if (selectedStage) {
    const stage = STAGES.find((s) => s.id === selectedStage);
    return (
      <>
        <BossBattle
          stage={stage}
          onWin={handleWin}
          onLose={() => setSelectedStage(null)}
          onBack={() => setSelectedStage(null)}
        />
        <AnimatePresence>
          {showChest && (
            <ChestReveal
              stage={stage}
              onClaim={handleClaimChest}
              onClose={() => { setShowChest(false); setSelectedStage(null); }}
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-5xl mb-3"
        >
          🗺️
        </motion.div>
        <h2 className="text-2xl font-black mb-1">Aventura de Memes</h2>
        <p className="text-sm text-muted-foreground">Use suas cartas para derrotar chefões e ganhar baús!</p>
        <div className="flex items-center justify-center gap-1 mt-2 text-xs text-muted-foreground">
          <Swords className="w-3 h-3" />
          <span>{ownedIds.length} cartas no deck</span>
          <span className="mx-1">·</span>
          <span>{completedStages.length}/{STAGES.length} chefões derrotados</span>
        </div>
      </div>

      <div className="space-y-3">
        {STAGES.map((stage, i) => {
          const locked = ownedIds.length < stage.requiredCards;
          const completed = completedStages.includes(stage.id);
          return (
            <motion.button
              key={stage.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={!locked ? { scale: 1.02 } : {}}
              onClick={() => !locked && setSelectedStage(stage.id)}
              disabled={locked}
              className={`w-full rounded-2xl border p-4 text-left relative overflow-hidden transition-all ${
                locked ? "border-border bg-card/50 opacity-50" :
                completed ? `${stage.border} bg-gradient-to-r ${stage.theme} bg-opacity-10` :
                `${stage.border} bg-card hover:border-primary/50`
              }`}
            >
              <div className="flex items-center gap-4 relative z-10">
                <div className={`w-14 h-14 rounded-2xl border ${stage.border} bg-black/20 flex items-center justify-center text-3xl shrink-0`}>
                  {locked ? <Lock className="w-6 h-6 text-muted-foreground" /> : stage.boss.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-black ${locked ? "text-muted-foreground" : stage.text}`}>
                      {stage.name}
                    </h3>
                    {completed && <span className="text-green-400 text-sm">✓</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Chefão: {locked ? "???" : stage.boss.name}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-yellow-400 font-bold">+{stage.reward} ✨</span>
                    {locked && <span className="text-xs text-red-400 font-bold">{stage.requiredCards} cartas necessárias</span>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-lg ${completed ? "opacity-50" : ""}`}>
                    {completed ? stage.chestEmoji : "🔒"}
                  </div>
                </div>
              </div>

              {/* Stage number */}
              <div className={`absolute top-3 right-3 text-5xl font-black opacity-10 ${stage.text}`}>
                {stage.id}
              </div>
            </motion.button>
          );
        })}
      </div>

      <div className="text-center mt-8">
        <button
          onClick={onBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Voltar aos jogos
        </button>
      </div>
    </div>
  );
}