import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MEME_CARDS, RARITY_CONFIG, getOwnedCards } from "../../lib/memeCards";
import { SFX } from "../../lib/audioManager";
import { updateRoom, subscribeRoom } from "../../lib/onlineDuel";

const RARITY_POWER = { comum: 10, incomum: 25, raro: 50, "épico": 100, "lendário": 200 };
const cardPower = (card) => RARITY_POWER[card.rarity] || 10;
const effectivePower = (card) => Math.round(cardPower(card) * (1 + Math.random() * 0.6));

function buildPlayerPool() {
  const owned = getOwnedCards();
  let pool = owned
    .map((id) => MEME_CARDS.find((c) => c.id === id))
    .filter(Boolean);
  if (pool.length < 3) {
    const fillers = MEME_CARDS.filter((c) => c.rarity === "comum" && !pool.includes(c));
    pool = [...pool, ...fillers].slice(0, 6);
  }
  return pool;
}

export default function OnlineCardDuel({ room, myEmail, onDone }) {
  const isHost = room.host_email === myEmail;
  const [liveRoom, setLiveRoom] = useState(room);
  const [pool] = useState(buildPlayerPool);
  const [myDeck, setMyDeck] = useState([]);
  const [myHand, setMyHand] = useState([]);
  const [revealing, setRevealing] = useState(false);
  const [roundResult, setRoundResult] = useState(null);
  const resolvedRef = useRef(false);

  // Realtime subscription to the room
  useEffect(() => {
    const unsub = subscribeRoom(room.id, (updated) => {
      setLiveRoom((prev) => ({ ...prev, ...updated }));
    });
    return unsub;
  }, [room.id]);

  const opponentName = isHost ? liveRoom.guest_name : liveRoom.host_name;
  const myWins = isHost ? liveRoom.host_wins : liveRoom.guest_wins;
  const oppWins = isHost ? liveRoom.guest_wins : liveRoom.host_wins;
  const myReady = isHost ? liveRoom.host_ready : liveRoom.guest_ready;
  const oppReady = isHost ? liveRoom.guest_ready : liveRoom.host_ready;
  const myPlayed = isHost ? liveRoom.host_played : liveRoom.guest_played;
  const oppPlayed = isHost ? liveRoom.guest_played : liveRoom.host_played;

  const bothReady = liveRoom.host_ready && liveRoom.guest_ready;
  const bothPlayed = liveRoom.host_played && liveRoom.guest_played;
  const finished = liveRoom.status === "finished";

  // Submit deck
  const submitDeck = async () => {
    setMyHand([...myDeck]);
    await updateRoom(room.id, isHost ? { host_ready: true } : { guest_ready: true });
    SFX.win();
  };

  // Play a card
  const playCard = async (card) => {
    if (revealing || myPlayed) return;
    setRevealing(true);
    setMyHand((h) => h.filter((c) => c.id !== card.id));
    await updateRoom(room.id, isHost ? { host_played: card.id } : { guest_played: card.id });
  };

  // When both have played, reveal and (host) resolve the round
  useEffect(() => {
    if (!bothPlayed || resolvedRef.current) return;
    resolvedRef.current = true;
    const myCard = MEME_CARDS.find((c) => c.id === myPlayed);
    const oppCard = MEME_CARDS.find((c) => c.id === oppPlayed);
    const pPow = effectivePower(myCard);
    const aPow = effectivePower(oppCard);
    let result;
    if (pPow > aPow) result = "win";
    else if (pPow < aPow) result = "lose";
    else result = "tie";
    setRoundResult({ result, myCard, oppCard });
    if (result === "win") SFX.win();
    else if (result === "lose") SFX.lose();
    else SFX.bigAura();

    setTimeout(() => {
      if (isHost) {
        const newHostWins = liveRoom.host_wins + (result === "win" ? 1 : 0);
        const newGuestWins = liveRoom.guest_wins + (result === "lose" ? 1 : 0);
        const nextRound = liveRoom.round + 1;
        if (nextRound >= 3) {
          let winner = "";
          if (newHostWins > newGuestWins) winner = "host";
          else if (newGuestWins > newHostWins) winner = "guest";
          updateRoom(room.id, {
            host_wins: newHostWins,
            guest_wins: newGuestWins,
            round: nextRound,
            host_played: "",
            guest_played: "",
            status: "finished",
            winner,
          });
        } else {
          updateRoom(room.id, {
            host_wins: newHostWins,
            guest_wins: newGuestWins,
            round: nextRound,
            host_played: "",
            guest_played: "",
          });
        }
      }
      setRoundResult(null);
      setRevealing(false);
      resolvedRef.current = false;
    }, 2200);
  }, [bothPlayed]);

  // Finished → notify parent
  useEffect(() => {
    if (finished) {
      const iWon = (liveRoom.winner === "host" && isHost) || (liveRoom.winner === "guest" && !isHost);
      const tie = !liveRoom.winner;
      setTimeout(() => onDone({ iWon, tie, myWins, oppWins }), 1500);
    }
  }, [finished]);

  // ===== DECK SELECTION =====
  if (!bothReady) {
    const toggle = (card) => {
      if (myDeck.find((c) => c.id === card.id)) {
        setMyDeck((d) => d.filter((c) => c.id !== card.id));
      } else if (myDeck.length < 3) {
        setMyDeck((d) => [...d, card]);
      }
    };

    return (
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-between mb-4 text-xs">
          <span className="font-black">vs {opponentName || "..."}</span>
          <span className={oppReady ? "text-green-400 font-bold" : "text-muted-foreground"}>
            {oppReady ? "Oponente pronto ✓" : "Aguardando oponente..."}
          </span>
        </div>
        <div className="text-center mb-4">
          <h3 className="font-black text-lg">Monte seu deck</h3>
          <p className="text-muted-foreground text-xs">Escolha 3 cartas para a batalha online</p>
        </div>
        <div className="flex justify-center gap-1.5 mb-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`w-10 h-14 rounded-lg border-2 flex items-center justify-center text-xl ${myDeck[i] ? `${RARITY_CONFIG[myDeck[i].rarity].bg} bg-card` : "border-dashed border-border bg-secondary/40"}`}>
              {myDeck[i]?.emoji || ""}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 mb-6">
          {pool.map((card) => {
            const selected = myDeck.find((c) => c.id === card.id);
            return (
              <button key={card.id} onClick={() => toggle(card)} disabled={myReady}
                className={`relative rounded-xl border p-2 text-center transition-all disabled:opacity-50 ${selected ? "border-primary bg-primary/10 scale-95" : `${RARITY_CONFIG[card.rarity].bg} bg-card hover:scale-105`}`}>
                <div className="text-2xl">{card.emoji}</div>
                <div className="text-[10px] font-bold leading-tight mt-0.5 truncate">{card.name}</div>
                <div className={`text-[9px] font-black ${RARITY_CONFIG[card.rarity].color}`}>⚡{cardPower(card)}</div>
              </button>
            );
          })}
        </div>
        {myReady ? (
          <div className="text-center text-sm text-muted-foreground py-4 animate-pulse">Pronto! Aguardando oponente montar o deck...</div>
        ) : (
          <button onClick={submitDeck} disabled={myDeck.length !== 3}
            className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground disabled:opacity-40 transition-all hover:bg-primary/90">
            {myDeck.length !== 3 ? `Escolha ${3 - myDeck.length} mais` : "✓ CONFIRMAR DECK"}
          </button>
        )}
      </div>
    );
  }

  // ===== FINISHED =====
  if (finished) {
    const iWon = (liveRoom.winner === "host" && isHost) || (liveRoom.winner === "guest" && !isHost);
    const tie = !liveRoom.winner;
    return (
      <div className="max-w-sm mx-auto px-4 py-12 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
          className="text-7xl mb-4">{tie ? "🤝" : iWon ? "🏆" : "😢"}</motion.div>
        <h2 className="text-3xl font-black mb-1">{tie ? "Empate!" : iWon ? "Você venceu!" : "Você perdeu!"}</h2>
        <p className="text-muted-foreground text-sm mb-6">{myWins} x {oppWins}</p>
      </div>
    );
  }

  // ===== BATTLE =====
  const myCard = myPlayed ? MEME_CARDS.find((c) => c.id === myPlayed) : null;
  const oppCard = (bothPlayed && oppPlayed) ? MEME_CARDS.find((c) => c.id === oppPlayed) : null;

  return (
    <div className="max-w-md mx-auto px-4">
      <div className="flex items-center justify-between mb-3 text-xs font-black">
        <span className="text-rose-400">{opponentName || "Oponente"}: {oppWins}</span>
        <span className="text-muted-foreground">Rodada {liveRoom.round + 1}/3</span>
        <span className="text-blue-400">VOCÊ: {myWins}</span>
      </div>

      {/* Opponent play area */}
      <div className="flex justify-center mb-4">
        <div className="w-24 h-32 rounded-xl border-2 border-rose-500/40 bg-card flex items-center justify-center">
          <AnimatePresence mode="wait">
            {oppCard ? (
              <motion.div key={oppCard.id} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} className="text-center">
                <div className="text-4xl">{oppCard.emoji}</div>
                <div className="text-[10px] font-bold truncate px-1">{oppCard.name}</div>
                <div className={`text-xs font-black ${RARITY_CONFIG[oppCard.rarity].color}`}>⚡{cardPower(oppCard)}</div>
              </motion.div>
            ) : (
              <span className="text-3xl opacity-40">{oppPlayed ? "🤖" : "⏳"}</span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Round result */}
      <AnimatePresence>
        {roundResult && (
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
            className={`text-center font-black text-2xl mb-2 ${roundResult.result === "win" ? "text-green-400" : roundResult.result === "lose" ? "text-rose-400" : "text-yellow-400"}`}>
            {roundResult.result === "win" ? "VITÓRIA! 🎉" : roundResult.result === "lose" ? "DERROTA 💀" : "EMPATE 🤝"}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Your play area */}
      <div className="flex justify-center mb-4">
        <div className="w-24 h-32 rounded-xl border-2 border-blue-500/40 bg-card flex items-center justify-center">
          <AnimatePresence mode="wait">
            {myCard ? (
              <motion.div key={myCard.id} initial={{ rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} className="text-center">
                <div className="text-4xl">{myCard.emoji}</div>
                <div className="text-[10px] font-bold truncate px-1">{myCard.name}</div>
                <div className={`text-xs font-black ${RARITY_CONFIG[myCard.rarity].color}`}>⚡{cardPower(myCard)}</div>
              </motion.div>
            ) : (
              <span className="text-3xl opacity-40">🧑</span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Your hand */}
      <h4 className="text-xs font-bold text-muted-foreground text-center mb-2">
        {myPlayed ? "Aguardando oponente jogar..." : "Sua mão — escolha uma carta"}
      </h4>
      <div className="flex justify-center gap-3">
        {myHand.map((card) => (
          <motion.button key={card.id} whileTap={{ scale: 0.9 }} disabled={revealing || !!myPlayed}
            onClick={() => playCard(card)}
            className={`relative rounded-xl border p-3 text-center transition-all ${RARITY_CONFIG[card.rarity].bg} bg-card hover:scale-105 hover:border-primary/60 disabled:opacity-60`}>
            <div className="text-3xl">{card.emoji}</div>
            <div className="text-[10px] font-bold truncate w-16">{card.name}</div>
            <div className={`text-xs font-black ${RARITY_CONFIG[card.rarity].color}`}>⚡{cardPower(card)}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}