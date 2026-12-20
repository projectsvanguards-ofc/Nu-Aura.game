import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Swords, Sparkles, Trophy } from "lucide-react";
import { getAura, spendAura, addAura } from "../lib/auraStore";
import { checkAndUnlock } from "../lib/achievements";
import { addDuelWin, getDuelWins, checkAndAwardTrophies } from "../lib/trophies";
import AchievementUnlock from "../components/AchievementUnlock";
import DuelClickSpeed from "../components/duel/DuelClickSpeed";
import DuelMathRush from "../components/duel/DuelMathRush";
import CardDuel from "../components/duel/CardDuel";
import QuickChat from "../components/duel/QuickChat";
import VictoryCelebration from "../components/VictoryCelebration";
import ChestReward from "../components/ChestReward";
import { getChestForBet } from "../lib/chests";
import { addDuelRecord, addTotalAuraEarned } from "../lib/duelHistory";

const GAMES = [
  { id: "click", label: "Speed Click", emoji: "⚡", description: "Mais cliques em 10s vence" },
  { id: "math", label: "Matemática", emoji: "🧠", description: "Mais respostas certas vence" },
  { id: "cards", label: "Duelo de Cartas", emoji: "🃏", description: "Monte um deck e vença a IA" },
];

const BET_OPTIONS = [100, 250, 500, 1000, 2500, 5000];

export default function Duel() {
  const [phase, setPhase] = useState("setup"); // setup | p1 | p2 | result
  const [selectedGame, setSelectedGame] = useState(null);
  const [bet, setBet] = useState(500);
  const [p1Score, setP1Score] = useState(null);
  const [p2Score, setP2Score] = useState(null);
  const [aura, setAura] = useState(getAura);
  const [achQueue, setAchQueue] = useState([]);
  const [chestReward, setChestReward] = useState(null);

  const canAfford = aura >= bet;

  const startDuel = () => {
    spendAura(bet);
    setAura(getAura()); // reserve player's bet
    setPhase(selectedGame === "cards" ? "cardduel" : "p1");
  };

  const handleCardDuelDone = (playerRounds, aiRounds) => {
    setP1Score(playerRounds);
    setP2Score(aiRounds);
    setPhase("result");
  };

  const handleP1Done = (score) => {
    setP1Score(score);
    setPhase("p2");
  };

  const handleP2Done = (score) => {
    setP2Score(score);
    setPhase("result");
  };

  // determine winner when both scores exist
  const p1Wins = p2Score !== null && p1Score >= p2Score;
  const tie = p1Score === p2Score;
  const pot = bet * 2;
  const isAiDuel = selectedGame === "cards";
  const showVictory = isAiDuel && p1Wins && !tie && phase === "result";

  const handleCollect = () => {
    let auraDelta = 0;
    let result = "loss";
    if (tie) {
      addAura(bet);
      auraDelta = 0;
      result = "tie";
    } else if (p1Wins) {
      addAura(pot);
      auraDelta = pot - bet; // won pot minus own bet
      result = "win";
      addTotalAuraEarned(auraDelta);
      addDuelWin();
      checkAndAwardTrophies({ duelWins: getDuelWins(), totalAura: getAura() });
      const newlyUnlocked = checkAndUnlock({ duelWin: true, totalAura: getAura() });
      if (newlyUnlocked.length) {
        newlyUnlocked.forEach((a) => addAura(a.reward));
        setAchQueue((q) => [...q, ...newlyUnlocked]);
      }
      // Award a chest on AI duel wins
      if (isAiDuel) setChestReward(getChestForBet(bet));
    } else {
      auraDelta = -bet;
      result = "loss";
    }
    addDuelRecord({
      gameMode: isAiDuel ? "Duelo de Cartas (IA)" : GAMES.find((g) => g.id === selectedGame)?.label || "Duelo",
      result,
      auraDelta,
      opponent: isAiDuel ? "IA" : "Jogador 2",
    });
    setAura(getAura());
    setPhase("setup");
    setP1Score(null);
    setP2Score(null);
    setSelectedGame(null);
  };

  const GameComponent = selectedGame === "click" ? DuelClickSpeed : DuelMathRush;

  return (
    <div className="min-h-screen bg-background">
      <AchievementUnlock
        achievements={achQueue}
        onDismiss={() => setAchQueue((q) => q.slice(1))}
      />
      <AnimatePresence>
        {showVictory && <VictoryCelebration />}
      </AnimatePresence>
      <AnimatePresence>
        {chestReward && (
          <ChestReward
            chest={chestReward}
            onClose={() => setChestReward(null)}
          />
        )}
      </AnimatePresence>
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-primary" />
            <span className="font-black text-xl">Duelo de Aura</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{aura.toLocaleString("pt-BR")}</span>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {/* SETUP */}
        {phase === "setup" && (
          <motion.div key="setup" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-md mx-auto px-4 py-8">
            <div className="text-center mb-6">
              <div className="text-5xl mb-3">⚔️</div>
              <h2 className="text-2xl font-black mb-1">Desafie um amigo</h2>
              <p className="text-muted-foreground text-sm">Dois jogadores, mesmo dispositivo. Vencedor leva tudo.</p>
            </div>

            {/* Online entry */}
            <Link to="/duel-online"
              className="flex items-center gap-3 w-full mb-6 p-4 rounded-2xl bg-gradient-to-r from-cyan-500/15 to-primary/10 border border-cyan-400/40 hover:border-cyan-400/70 transition-all">
              <span className="text-2xl">🌐</span>
              <div className="flex-1 text-left">
                <p className="font-black text-sm text-cyan-300">Duelo Online</p>
                <p className="text-xs text-muted-foreground">Desafie amigos ou crie uma sala por código</p>
              </div>
              <span className="text-cyan-300 text-lg">→</span>
            </Link>

            {/* Game selection */}
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Escolha o jogo</h3>
            <div className="grid grid-cols-2 gap-3 mb-6">
              {GAMES.map((g) => (
                <button key={g.id} onClick={() => setSelectedGame(g.id)}
                  className={`rounded-2xl border p-4 text-left transition-all ${selectedGame === g.id ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"}`}>
                  <div className="text-3xl mb-2">{g.emoji}</div>
                  <div className="font-bold text-sm">{g.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{g.description}</div>
                </button>
              ))}
            </div>

            {/* Bet selection */}
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Aposta (cada jogador)</h3>
            <div className="grid grid-cols-3 gap-2 mb-2">
              {BET_OPTIONS.map((b) => (
                <button key={b} onClick={() => setBet(b)}
                  className={`py-2.5 rounded-xl text-sm font-bold transition-all ${bet === b ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
                  ✨ {b.toLocaleString("pt-BR")}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center mb-6">
              Pote total: ✨ {(bet * 2).toLocaleString("pt-BR")} aura
            </p>

            <button onClick={startDuel} disabled={!selectedGame || !canAfford}
              className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-primary/90">
              {!canAfford ? "Aura insuficiente 💀" : "⚔️ INICIAR DUELO"}
            </button>
            {!canAfford && (
              <p className="text-xs text-destructive text-center mt-2">Você precisa de ✨ {bet.toLocaleString("pt-BR")} para apostar</p>
            )}
          </motion.div>
        )}

        {/* PLAYER 1 */}
        {phase === "p1" && (
          <motion.div key="p1" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
            className="py-6">
            <div className="flex items-center justify-between max-w-md mx-auto px-4 mb-4">
              <span className="bg-blue-500 text-white text-xs font-black px-3 py-1.5 rounded-full">👤 JOGADOR 1</span>
              <p className="text-muted-foreground text-xs">Pote: ✨ {pot.toLocaleString("pt-BR")}</p>
              <QuickChat playerLabel="J1" color="blue" />
            </div>
            <GameComponent onComplete={handleP1Done} />
          </motion.div>
        )}

        {/* PLAYER 2 */}
        {phase === "p2" && (
          <motion.div key="p2" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
            className="py-6">
            <div className="flex items-center justify-between max-w-md mx-auto px-4 mb-4">
              <span className="bg-rose-500 text-white text-xs font-black px-3 py-1.5 rounded-full">👤 JOGADOR 2</span>
              <p className="text-muted-foreground text-xs">J1: <strong>{p1Score}</strong> pts</p>
              <QuickChat playerLabel="J2" color="rose" />
            </div>
            <GameComponent onComplete={handleP2Done} />
          </motion.div>
        )}

        {/* CARD DUEL vs IA */}
        {phase === "cardduel" && (
          <motion.div key="cardduel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="py-6">
            <div className="flex items-center justify-between max-w-md mx-auto px-4 mb-4">
              <span className="bg-primary text-primary-foreground text-xs font-black px-3 py-1.5 rounded-full">🃏 DUELO DE CARTAS</span>
              <p className="text-muted-foreground text-xs">Pote: ✨ {pot.toLocaleString("pt-BR")}</p>
            </div>
            <CardDuel bet={bet} onComplete={handleCardDuelDone} />
          </motion.div>
        )}

        {/* RESULT */}
        {phase === "result" && (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="max-w-sm mx-auto px-4 py-12 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
              className="text-7xl mb-4">
              {tie ? "🤝" : p1Wins ? "🏆" : "🥇"}
            </motion.div>
            <h2 className="text-3xl font-black mb-1">
              {tie ? "Empate!" : p1Wins ? "Jogador 1 venceu!" : "Jogador 2 venceu!"}
            </h2>

            <div className="flex justify-center gap-6 my-6">
              <div className={`rounded-2xl border px-6 py-4 ${p1Wins && !tie ? "border-blue-500 bg-blue-500/10" : "border-border bg-card"}`}>
                <p className="text-xs text-muted-foreground mb-1">👤 J1</p>
                <p className="text-2xl font-black">{p1Score}</p>
                {p1Wins && !tie && <Trophy className="w-4 h-4 text-yellow-400 mx-auto mt-1" />}
              </div>
              <div className="flex items-center text-muted-foreground font-black text-xl">VS</div>
              <div className={`rounded-2xl border px-6 py-4 ${!p1Wins && !tie ? "border-rose-500 bg-rose-500/10" : "border-border bg-card"}`}>
                <p className="text-xs text-muted-foreground mb-1">👤 J2</p>
                <p className="text-2xl font-black">{p2Score}</p>
                {!p1Wins && !tie && <Trophy className="w-4 h-4 text-yellow-400 mx-auto mt-1" />}
              </div>
            </div>

            <div className="bg-primary/10 border border-primary/30 rounded-2xl px-6 py-4 mb-6">
              <p className="text-xs text-muted-foreground mb-1">Pote</p>
              <p className="text-3xl font-black text-primary">✨ {pot.toLocaleString("pt-BR")}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {tie ? "Devolvido ao J1" : p1Wins ? "Vai para Jogador 1" : "Vai para Jogador 2 (J1 perde a aposta)"}
              </p>
            </div>

            <button onClick={handleCollect}
              className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
              {tie || p1Wins ? "💰 Coletar Aura" : "😢 Aceitar derrota"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}