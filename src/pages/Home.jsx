import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import AuraBalance from "../components/AuraBalance";
import FarmButton from "../components/FarmButton";
import GameSelector from "../components/GameSelector";
import AuraHistory from "../components/AuraHistory";
import XPBar from "../components/XPBar";
import { getTotalXp, addTotalXp, getLevelInfo } from "../lib/xpSystem";
import { getAura, addAura, getEquipped, checkAuraMilestone } from "../lib/auraStore";
import { addTotalAuraEarned } from "../lib/duelHistory";
import EquippedDisplay from "../components/EquippedDisplay";
import MemeQuiz from "../components/games/MemeQuiz";
import ClickSpeed from "../components/games/ClickSpeed";
import EmojiSlots from "../components/games/EmojiSlots";
import PuzzleGame from "../components/games/PuzzleGame";
import WordSearch from "../components/games/WordSearch";
import ReactionTime from "../components/games/ReactionTime";
import MathRush from "../components/games/MathRush";
import MemoryMatch from "../components/games/MemoryMatch";
import SimonSays from "../components/games/SimonSays";
import TypingRush from "../components/games/TypingRush";
import ReflexoPerfeito from "../components/games/ReflexoPerfeito";
import RoletaRisco from "../components/games/RoletaRisco";
import AuraOculta from "../components/games/AuraOculta";
import ChuvaDeAura from "../components/games/ChuvaDeAura";
import VerdadeiroFalso from "../components/games/VerdadeiroFalso";
import FlappySigma from "../components/games/FlappySigma";
import QuebraCofre from "../components/games/QuebraCofre";
import Alquimista from "../components/games/Alquimista";
import MemeAdventure from "../components/games/MemeAdventure";
import CopaPenaltis from "../components/games/CopaPenaltis";
import CopaDraft from "../components/games/CopaDraft";
import CopaBanner from "../components/CopaBanner";
import DynamicEventBanner from "../components/DynamicEventBanner";
import ShareCard from "../components/ShareCard";
import { getEventAuraMultiplier } from "../lib/dynamicEvents";
import { getAuraMultiplier, getFlatAuraBonus, getXpMultiplier, getComboBonus, rollCrit } from "../lib/upgrades";
import { trackMission, getMissionProgress } from "../lib/missions";
import { MISSIONS } from "../components/DailyMissions";
import { getCurrentLevel } from "../components/BattlePass";
import AchievementUnlock from "../components/AchievementUnlock";
import { checkAndUnlock } from "../lib/achievements";
import BigAuraEffect from "../components/BigAuraEffect";
import LevelUpEffect from "../components/LevelUpEffect";
import AuraMilestoneEffect from "../components/AuraMilestoneEffect";
import DailyBonus from "../components/DailyBonus";
import Tutorial, { shouldShowTutorial } from "../components/Tutorial";
import MysteryBoxModal from "../components/MysteryBoxModal";
import ComboDisplay, { getComboInfo } from "../components/ComboDisplay";
import AudioControls from "../components/AudioControls";
import DayNightBanner from "../components/DayNightBanner";
import ClubCard from "../components/ClubCard";

import { startBgMusic, SFX } from "../lib/audioManager";
import { getCycleMultiplier } from "../lib/dayNightCycle";

import TournamentBanner from "../components/TournamentBanner";
import NewCardNotification from "../components/NewCardNotification";
import { unlockCardsOnLevelUp, getOwnedCards } from "../lib/memeCards";
import { checkAndAwardTrophies, updateMaxCombo } from "../lib/trophies";

const BP_STORAGE_KEY = "nuaura_battlepass";

function loadBpData() {
  try {return JSON.parse(localStorage.getItem(BP_STORAGE_KEY)) || {};}
  catch {return {};}
}

export default function Home() {
  const [aura, setAura] = useState(getAura);
  const [view, setView] = useState("home");
  const [history, setHistory] = useState([]);
  const [bpData, setBpData] = useState(loadBpData);
  const [totalXp, setTotalXp] = useState(getTotalXp);
  const [levelUpFlash, setLevelUpFlash] = useState(false);
  const [equipped, setEquipped] = useState(getEquipped);
  const [achQueue, setAchQueue] = useState([]);
  const [bigAuraAmount, setBigAuraAmount] = useState(null);
  const [levelUpXp, setLevelUpXp] = useState(null);
  const [showTutorial, setShowTutorial] = useState(shouldShowTutorial);
  const [showMysteryBox, setShowMysteryBox] = useState(false);
  const [combo, setCombo] = useState(0);
  const [newCards, setNewCards] = useState([]);
  const [showShareCard, setShowShareCard] = useState(false);
  const [missionData, setMissionData] = useState(getMissionProgress);
  const [auraMilestone, setAuraMilestone] = useState(null);

  // Start background music on first interaction
  useEffect(() => {
    const handleInteraction = () => {
      startBgMusic();
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("touchstart", handleInteraction);
    };
    window.addEventListener("click", handleInteraction);
    window.addEventListener("touchstart", handleInteraction);
    return () => {
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("touchstart", handleInteraction);
    };
  }, []);

  // Refresh equipped when returning to home
  useEffect(() => {
    if (view === "home") setEquipped(getEquipped());
  }, [view]);

  // persist battle pass data
  useEffect(() => {
    localStorage.setItem(BP_STORAGE_KEY, JSON.stringify(bpData));
  }, [bpData]);

  const triggerAchievements = (newlyUnlocked) => {
    if (!newlyUnlocked.length) return;
    // Give aura reward for each
    newlyUnlocked.forEach((a) => addAura(a.reward));
    setAura(getAura());
    setAchQueue((q) => [...q, ...newlyUnlocked]);
  };

  const addBpXp = (xpGain) => {
    setBpData((prev) => ({ ...prev, xp: (prev.xp || 0) + xpGain }));
  };

  const gameNames = {
    "meme-quiz": { name: "Meme Quiz", emoji: "🧠" },
    "click-speed": { name: "Speed Click", emoji: "⚡" },
    "emoji-slots": { name: "Emoji Slots", emoji: "🎰" },
    "puzzle": { name: "Quebra-Cabeça", emoji: "🧩" },
    "word-search": { name: "Caça Palavras", emoji: "🔍" },
    "reaction": { name: "Tempo de Reação", emoji: "⚡" },
    "math-rush": { name: "Matemática Relâmpago", emoji: "🧠" },
    "memory-match": { name: "Memória de Emojis", emoji: "🎨" },
    "simon-says": { name: "Sequência Sigma", emoji: "🧠" },
    "typing-rush": { name: "Digitação Relâmpago", emoji: "⌨️" },
    "reflexo-perfeito": { name: "Reflexo Perfeito", emoji: "🎯" },
    "roleta-risco": { name: "Roleta do Risco", emoji: "🎲" },
    "aura-oculta": { name: "Aura Oculta", emoji: "🔍" },
    "chuva-aura": { name: "Chuva de Aura", emoji: "🌧️" },
    "verdadeiro-falso": { name: "Verdadeiro ou Falso", emoji: "⚡" },
    "flappy-sigma": { name: "Flappy Sigma", emoji: "🗿" },
    "quebra-cofre": { name: "Quebra-Cofre", emoji: "🔒" },
    "alquimista": { name: "O Alquimista", emoji: "⚗️" },
    "meme-adventure": { name: "Aventura de Memes", emoji: "🗺️" },
    "copa-penaltis": { name: "Pênaltis da Copa", emoji: "⚽" },
    "copa-draft": { name: "Draft da Copa", emoji: "🏟️" }
  };

  const handleGameComplete = (gameId, earned, extra = {}) => {
    // Combo: if earned > 0 it counts as a win, else reset
    const isWin = earned > 0;
    const newCombo = isWin ? combo + 1 : 0;
    setCombo(newCombo);

    // Apply combo + dynamic event multipliers to earned aura
    const comboMult = getComboInfo(newCombo).multiplier + getComboBonus();
    const eventMult = getEventAuraMultiplier(gameId);
    const cycleMult = getCycleMultiplier();
    const auraMult = getAuraMultiplier();
    const flatBonus = getFlatAuraBonus();
    const crit = rollCrit();
    const finalEarned = Math.round((earned + flatBonus) * comboMult * eventMult * cycleMult * auraMult * crit);

    addAura(finalEarned);
    addTotalAuraEarned(finalEarned);
    setAura(getAura());
    const milestone = checkAuraMilestone();
    if (milestone) setAuraMilestone(milestone);
    const info = gameNames[gameId];
    const xpGain = Math.round(finalEarned * getXpMultiplier());
    const prevLevel = getLevelInfo(getTotalXp()).current.level;
    addTotalXp(xpGain);
    addBpXp(xpGain);
    const newXp = getTotalXp();
    setTotalXp(newXp);
    const newLevel = getLevelInfo(newXp).current.level;
    if (newLevel > prevLevel) {
      setLevelUpFlash(true);
      setTimeout(() => setLevelUpFlash(false), 3000);
      setLevelUpXp(newXp);
      SFX.levelUp();
      // Unlock meme cards for new level
      const newCardsEarned = unlockCardsOnLevelUp(newLevel);
      if (newCardsEarned.length) setNewCards((q) => [...q, ...newCardsEarned]);
    }
    // Update max combo & check trophies
    updateMaxCombo(newCombo);
    checkAndAwardTrophies({
      totalAura: getAura(),
      level: newLevel,
      maxCombo: newCombo,
      cardsOwned: getOwnedCards().length,
    });
    if (finalEarned >= 300) {
      setBigAuraAmount(finalEarned);
      SFX.bigAura();
    } else if (isWin) {
      SFX.win();
    } else {
      SFX.lose();
    }
    if (newCombo >= 2) SFX.combo();
    setHistory((prev) => [
      { game: info.name, emoji: info.emoji, aura: finalEarned, time: "agora", combo: newCombo > 1 ? newCombo : undefined },
      ...prev
    ]);
    // Track daily missions
    trackMission("gamesPlayed");
    if (gameId === "click-speed" && (extra.clicks || 0) >= 100) trackMission("clickRecord", 1);
    if (gameId === "meme-quiz" && finalEarned >= 200) trackMission("quizBest", 1);
    if (gameId === "emoji-slots" && earned > 0) trackMission("slotsWins", 1);
    // Check achievements
    const totalAura = getAura();
    const triggers = {
      firstGame: true,
      memeMaxScore: gameId === "meme-quiz" && finalEarned >= 200,
      clickCount: gameId === "click-speed" ? (extra.clicks || 0) : 0,
      mathScore: gameId === "math-rush" ? (extra.score || 0) : 0,
      memoryComplete: gameId === "memory-match",
      simonPerfect: gameId === "simon-says" && earned >= 800,
      typingWords: gameId === "typing-rush" ? (extra.words || 0) : 0,
      reactionAvg: gameId === "reaction" ? (extra.avg || 9999) : null,
      slotsJackpot: gameId === "emoji-slots" && finalEarned >= 900,
      totalAura,
      xpLevel: getLevelInfo(newXp).current.level,
    };
    const newlyUnlocked = checkAndUnlock(triggers);
    triggerAchievements(newlyUnlocked);
    setView("home");
  };

  const renderGame = () => {
    const props = {
      onBack: () => setView("games")
    };

    switch (view) {
      case "meme-quiz":
        return (
          <MemeQuiz
            {...props}
            onComplete={(earned, extra) => handleGameComplete("meme-quiz", earned, extra)} />);


      case "click-speed":
        return (
          <ClickSpeed
            {...props}
            onComplete={(earned, extra) => handleGameComplete("click-speed", earned, extra)} />);


      case "emoji-slots":
        return (
          <EmojiSlots
            {...props}
            onComplete={(earned, extra) => handleGameComplete("emoji-slots", earned, extra)} />);


      case "puzzle":
        return (
          <PuzzleGame
            {...props}
            onComplete={(earned) => handleGameComplete("puzzle", earned)} />);


      case "word-search":
        return (
          <WordSearch
            {...props}
            onComplete={(earned) => handleGameComplete("word-search", earned)} />);


      case "reaction":
        return (
          <ReactionTime
            {...props}
            onComplete={(earned) => handleGameComplete("reaction", earned)} />);


      case "math-rush":
        return (
          <MathRush
            {...props}
            onComplete={(earned) => handleGameComplete("math-rush", earned)} />);


      case "memory-match":
        return (
          <MemoryMatch
            {...props}
            onComplete={(earned) => handleGameComplete("memory-match", earned)} />);


      case "simon-says":
        return (
          <SimonSays
            {...props}
            onComplete={(earned) => handleGameComplete("simon-says", earned)} />);


      case "typing-rush":
        return <TypingRush {...props} onComplete={(earned) => handleGameComplete("typing-rush", earned)} />;
      case "reflexo-perfeito":
        return <ReflexoPerfeito {...props} onComplete={(earned) => handleGameComplete("reflexo-perfeito", earned)} />;
      case "roleta-risco":
        return <RoletaRisco {...props} onComplete={(earned) => handleGameComplete("roleta-risco", earned)} />;
      case "aura-oculta":
        return <AuraOculta {...props} onComplete={(earned) => handleGameComplete("aura-oculta", earned)} />;
      case "chuva-aura":
        return <ChuvaDeAura {...props} onComplete={(earned) => handleGameComplete("chuva-aura", earned)} />;
      case "verdadeiro-falso":
        return <VerdadeiroFalso {...props} onComplete={(earned) => handleGameComplete("verdadeiro-falso", earned)} />;
      case "flappy-sigma":
        return <FlappySigma {...props} onComplete={(earned) => handleGameComplete("flappy-sigma", earned)} />;
      case "quebra-cofre":
        return <QuebraCofre {...props} onComplete={(earned) => handleGameComplete("quebra-cofre", earned)} />;
      case "alquimista":
        return <Alquimista {...props} onComplete={(earned) => handleGameComplete("alquimista", earned)} />;
      case "meme-adventure":
        return <MemeAdventure {...props} onComplete={(earned) => handleGameComplete("meme-adventure", earned)} />;
      case "copa-penaltis":
        return <CopaPenaltis {...props} onComplete={(earned) => handleGameComplete("copa-penaltis", earned)} />;
      case "copa-draft":
        return <CopaDraft {...props} onComplete={(earned) => handleGameComplete("copa-draft", earned)} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AchievementUnlock
        achievements={achQueue}
        onDismiss={() => setAchQueue((q) => q.slice(1))}
      />
      {bigAuraAmount !== null && (
        <BigAuraEffect amount={bigAuraAmount} onDone={() => setBigAuraAmount(null)} />
      )}
      {auraMilestone !== null && (
        <AuraMilestoneEffect milestone={auraMilestone} onDone={() => setAuraMilestone(null)} />
      )}
      {levelUpXp !== null && (
        <LevelUpEffect
          xp={levelUpXp}
          onDone={() => setLevelUpXp(null)}
          onShare={() => { setLevelUpXp(null); setShowShareCard(true); }}
        />
      )}
      {showShareCard && <ShareCard onClose={() => setShowShareCard(false)} />}
      <AnimatePresence>
        {showTutorial && <Tutorial onClose={() => setShowTutorial(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showMysteryBox && (
          <MysteryBoxModal
            onClose={() => setShowMysteryBox(false)}
            onAuraChange={(v) => setAura(v)}
          />
        )}
      </AnimatePresence>
      <NewCardNotification cards={newCards} onDismiss={() => setNewCards((q) => q.slice(1))} />
      <ComboDisplay combo={combo} />
      <AudioControls />
      <Header />

      <AnimatePresence mode="wait">
        {view === "home" &&
        <motion.div
          key="home"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}>
          
            <XPBar xp={totalXp} levelUpFlash={levelUpFlash} />
            <EquippedDisplay equipped={equipped} combo={combo} level={getLevelInfo(totalXp).current.level} />
            <AuraBalance aura={aura} />
            <FarmButton onClick={() => setView("games")} />

            {/* Quick Access: Missões + Passe */}
            <div className="max-w-md mx-auto px-4 pt-3 pb-2">
              <div className="grid grid-cols-2 gap-3">
                <Link to="/missoes"
                  className="relative flex flex-col p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/40 hover:border-primary/70 transition-all group">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">🎯</span>
                    <span className="font-black text-sm text-primary">Missões</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-2">Complete e ganhe Aura</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs font-bold text-primary">{missionData.claimed?.length || 0}/{MISSIONS.length} feitas</span>
                    <span className="text-primary text-base group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </Link>
                <Link to="/shop" state={{ initialTab: "passe" }}
                  className="relative flex flex-col p-4 rounded-2xl bg-gradient-to-br from-yellow-500/20 to-amber-500/10 border border-yellow-500/40 hover:border-yellow-500/70 transition-all group">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-2xl">⭐</span>
                    <span className="font-black text-sm text-yellow-400">Passe</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-2">Colete recompensas</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs font-bold text-yellow-400">Nv {getCurrentLevel(bpData.xp || 0)}/10</span>
                    <span className="text-yellow-400 text-base group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </Link>
              </div>
            </div>

            <div className="max-w-md mx-auto px-4 py-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-card border border-border rounded-xl p-4 text-center">
                  <p className="text-2xl mb-1">🎮</p>
                  <p className="text-xs text-muted-foreground">{Object.keys(gameNames).length} jogos</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 text-center">
                  <p className="text-2xl mb-1">🏆</p>
                  <p className="text-xs text-muted-foreground">{history.length} partidas</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 text-center">
                  <p className="text-2xl mb-1">⚡</p>
                  <p className="text-xs text-muted-foreground">{aura} saldo</p>
                </div>
              </div>
            </div>

            <DynamicEventBanner />
            <DayNightBanner />
            <ClubCard />

            {/* Daily Bonus + Mystery Box row */}
            <div className="max-w-md mx-auto px-4 pb-2 space-y-2">
              <DailyBonus onClaim={(earned) => {
                addAura(earned);
                setAura(getAura());
                setBigAuraAmount(earned);
                const ms = checkAuraMilestone();
                if (ms) setAuraMilestone(ms);
              }} />
              <button
                onClick={() => setShowMysteryBox(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl border border-purple-500/40 bg-gradient-to-r from-purple-500/10 to-violet-500/5 text-sm font-bold hover:border-purple-400/60 transition-all"
              >
                <span className="text-xl">🎁</span>
                <div className="flex-1 text-left">
                  <div className="font-black text-purple-300">Caixa Misteriosa</div>
                  <div className="text-xs text-muted-foreground">Abra e ganhe itens raros!</div>
                </div>
                <span className="text-xs text-purple-400 font-bold">a partir de 200 ✨</span>
              </button>
            </div>

            <CopaBanner onPlay={() => setView("copa-penaltis")} />
            <TournamentBanner />
            <AuraHistory history={history} />
          </motion.div>
        }

        {view === "games" &&
        <motion.div
          key="games"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="py-8">
          
            <div className="text-center mb-8">
              <h2 className="text-2xl font-black mb-1">GANHE AURA</h2>
              {combo >= 2 ? (
                <p className="text-sm font-black text-yellow-400">
                  🔥 Combo x{combo} — multiplicador {getComboInfo(combo).multiplier}x ativo!
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">Jogue e ganhe aura</p>
              )}
            </div>
            <GameSelector onSelectGame={(id) => setView(id)} />
            <div className="text-center mt-6">
              <button
              onClick={() => setView("home")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              
                ← Voltar ao início
              </button>
            </div>
          </motion.div>
        }

        {["meme-quiz", "click-speed", "emoji-slots", "puzzle", "word-search", "reaction", "math-rush", "memory-match", "simon-says", "typing-rush", "reflexo-perfeito", "roleta-risco", "aura-oculta", "chuva-aura", "verdadeiro-falso", "flappy-sigma", "quebra-cofre", "alquimista", "meme-adventure", "copa-penaltis", "copa-draft"].includes(view) &&
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="py-8">
          
            {renderGame()}
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}