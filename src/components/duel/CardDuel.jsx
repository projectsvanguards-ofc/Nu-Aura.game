import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MEME_CARDS, RARITY_CONFIG, getOwnedCards } from "../../lib/memeCards";
import { SFX } from "../../lib/audioManager";

const RARITY_POWER = {
  comum: 10,
  incomum: 25,
  raro: 50,
  "épico": 100,
  "lendário": 200,
};

const cardPower = (card) => RARITY_POWER[card.rarity] || 10;
const effectivePower = (card) => Math.round(cardPower(card) * (1 + Math.random() * 0.6));

function buildPlayerPool() {
  const owned = getOwnedCards();
  let pool = owned
    .map((id) => MEME_CARDS.find((c) => c.id === id))
    .filter(Boolean);
  // Ensure at least 3 cards — fill with comuns
  if (pool.length < 3) {
    const fillers = MEME_CARDS.filter((c) => c.rarity === "comum" && !pool.includes(c));
    pool = [...pool, ...fillers].slice(0, 6);
  }
  return pool;
}

function buildAiDeck() {
  const pool = [...MEME_CARDS];
  const deck = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    deck.push(pool.splice(idx, 1)[0]);
  }
  return deck;
}

export default function CardDuel({ bet, onComplete }) {
  const [phase, setPhase] = useState("deck"); // deck | battle | done
  const [pool] = useState(buildPlayerPool);
  const [playerDeck, setPlayerDeck] = useState([]);
  const [aiDeck, setAiDeck] = useState([]);
  const [round, setRound] = useState(0);
  const [playerWins, setPlayerWins] = useState(0);
  const [aiWins, setAiWins] = useState(0);
  const [playerHand, setPlayerHand] = useState([]);
  const [aiHand, setAiHand] = useState([]);
  const [playedPlayer, setPlayedPlayer] = useState(null);
  const [playedAi, setPlayedAi] = useState(null);
  const [roundResult, setRoundResult] = useState(null); // 'win' | 'lose' | 'tie'
  const [revealing, setRevealing] = useState(false);

  const startBattle = () => {
    setAiDeck(buildAiDeck());
    setPlayerHand([...playerDeck]);
    setAiHand([...buildAiDeck()]);
    setPhase("battle");
    setRound(0);
    setPlayerWins(0);
    setAiWins(0);
  };

  const playCard = (card) => {
    if (revealing) return;
    setRevealing(true);
    setPlayedPlayer(card);
    const aiCard = aiHand[Math.floor(Math.random() * aiHand.length)];
    setPlayedAi(aiCard);

    const pPow = effectivePower(card);
    const aPow = effectivePower(aiCard);
    let result;
    if (pPow > aPow) result = "win";
    else if (pPow < aPow) result = "lose";
    else result = "tie";

    setTimeout(() => {
      setRoundResult(result);
      if (result === "win") SFX.win();
      else if (result === "lose") SFX.lose();
      else SFX.bigAura();

      setTimeout(() => {
        const newP = playerWins + (result === "win" ? 1 : 0);
        const newA = aiWins + (result === "lose" ? 1 : 0);
        const nextRound = round + 1;
        setPlayerWins(newP);
        setAiWins(newA);
        setPlayerHand((h) => h.filter((c) => c.id !== card.id));
        setAiHand((h) => h.filter((c) => c.id !== aiCard.id));
        setPlayedPlayer(null);
        setPlayedAi(null);
        setRoundResult(null);
        setRevealing(false);

        if (nextRound >= 3) {
          onComplete(newP, newA);
        } else {
          setRound(nextRound);
        }
      }, 1600);
    }, 800);
  };

  // DECK SELECTION
  if (phase === "deck") {
    const toggle = (card) => {
      if (playerDeck.find((c) => c.id === card.id)) {
        setPlayerDeck((d) => d.filter((c) => c.id !== card.id));
      } else if (playerDeck.length < 3) {
        setPlayerDeck((d) => [...d, card]);
      }
    };

    return (
      <div className="max-w-md mx-auto px-4">
        <div className="text-center mb-4">
          <h3 className="font-black text-lg">Monte seu deck</h3>
          <p className="text-muted-foreground text-xs">Escolha 3 cartas para a batalha</p>
        </div>
        <div className="flex justify-center gap-1.5 mb-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`w-10 h-14 rounded-lg border-2 flex items-center justify-center text-xl ${
                playerDeck[i] ? `${RARITY_CONFIG[playerDeck[i].rarity].bg} bg-card` : "border-dashed border-border bg-secondary/40"
              }`}
            >
              {playerDeck[i]?.emoji || ""}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {pool.map((card) => {
            const selected = playerDeck.find((c) => c.id === card.id);
            return (
              <button
                key={card.id}
                onClick={() => toggle(card)}
                className={`relative rounded-xl border p-2 text-center transition-all ${
                  selected ? "border-primary bg-primary/10 scale-95" : `${RARITY_CONFIG[card.rarity].bg} bg-card hover:scale-105`
                }`}
              >
                <div className="text-2xl">{card.emoji}</div>
                <div className="text-[10px] font-bold leading-tight mt-0.5 truncate">{card.name}</div>
                <div className={`text-[9px] font-black ${RARITY_CONFIG[card.rarity].color}`}>
                  ⚡{cardPower(card)}
                </div>
              </button>
            );
          })}
        </div>
        <button
          onClick={startBattle}
          disabled={playerDeck.length !== 3}
          className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground disabled:opacity-40 transition-all hover:bg-primary/90"
        >
          {playerDeck.length !== 3 ? `Escolha ${3 - playerDeck.length} mais` : "⚔️ INICIAR BATALHA"}
        </button>
      </div>
    );
  }

  // BATTLE
  return (
    <div className="max-w-md mx-auto px-4">
      <div className="flex items-center justify-between mb-3 text-xs font-black">
        <span className="text-blue-400">VOCÊ: {playerWins}</span>
        <span className="text-muted-foreground">Rodada {round + 1}/3</span>
        <span className="text-rose-400">IA: {aiWins}</span>
      </div>

      {/* AI play area */}
      <div className="flex justify-center mb-4">
        <div className="w-24 h-32 rounded-xl border-2 border-rose-500/40 bg-card flex items-center justify-center">
          <AnimatePresence mode="wait">
            {playedAi ? (
              <motion.div
                key={playedAi.id}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                className="text-center"
              >
                <div className="text-4xl">{playedAi.emoji}</div>
                <div className="text-[10px] font-bold truncate px-1">{playedAi.name}</div>
                <div className={`text-xs font-black ${RARITY_CONFIG[playedAi.rarity].color}`}>⚡{cardPower(playedAi)}</div>
              </motion.div>
            ) : (
              <span className="text-3xl opacity-40">🤖</span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Round result */}
      <AnimatePresence>
        {roundResult && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`text-center font-black text-2xl mb-2 ${
              roundResult === "win" ? "text-green-400" : roundResult === "lose" ? "text-rose-400" : "text-yellow-400"
            }`}
          >
            {roundResult === "win" ? "VITÓRIA! 🎉" : roundResult === "lose" ? "DERROTA 💀" : "EMPATE 🤝"}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Your played card */}
      <div className="flex justify-center mb-4">
        <div className="w-24 h-32 rounded-xl border-2 border-blue-500/40 bg-card flex items-center justify-center">
          <AnimatePresence mode="wait">
            {playedPlayer ? (
              <motion.div
                key={playedPlayer.id}
                initial={{ rotateY: 90, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                className="text-center"
              >
                <div className="text-4xl">{playedPlayer.emoji}</div>
                <div className="text-[10px] font-bold truncate px-1">{playedPlayer.name}</div>
                <div className={`text-xs font-black ${RARITY_CONFIG[playedPlayer.rarity].color}`}>⚡{cardPower(playedPlayer)}</div>
              </motion.div>
            ) : (
              <span className="text-3xl opacity-40">🧑</span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Your hand */}
      <h4 className="text-xs font-bold text-muted-foreground text-center mb-2">Sua mão — escolha uma carta</h4>
      <div className="flex justify-center gap-3">
        {playerHand.map((card) => (
          <motion.button
            key={card.id}
            whileTap={{ scale: 0.9 }}
            disabled={revealing}
            onClick={() => playCard(card)}
            className={`relative rounded-xl border p-3 text-center transition-all ${RARITY_CONFIG[card.rarity].bg} bg-card hover:scale-105 hover:border-primary/60 disabled:opacity-60`}
          >
            <div className="text-3xl">{card.emoji}</div>
            <div className="text-[10px] font-bold truncate w-16">{card.name}</div>
            <div className={`text-xs font-black ${RARITY_CONFIG[card.rarity].color}`}>⚡{cardPower(card)}</div>
          </motion.button>
        ))}
      </div>
      {playerHand.length === 0 && (
        <p className="text-center text-muted-foreground text-sm mt-4">Calculando resultado...</p>
      )}
    </div>
  );
}