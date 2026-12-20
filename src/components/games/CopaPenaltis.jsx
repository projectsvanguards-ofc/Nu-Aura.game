import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Target } from "lucide-react";

// 6 zones in the goal: numbered 0-5
// 0 = top-left, 1 = top-center, 2 = top-right
// 3 = bottom-left, 4 = bottom-center, 5 = bottom-right
const ZONES = [
  { id: 0, label: "↖", x: "left-1/4", y: "top-1/4" },
  { id: 1, label: "↑", x: "left-1/2", y: "top-1/4" },
  { id: 2, label: "↗", x: "right-1/4", y: "top-1/4" },
  { id: 3, label: "↙", x: "left-1/4", y: "bottom-1/4" },
  { id: 4, label: "↓", x: "left-1/2", y: "bottom-1/4" },
  { id: 5, label: "↘", x: "right-1/4", y: "bottom-1/4" },
];

const MAX_ROUNDS = 5;

export default function CopaPenaltis({ onComplete, onBack }) {
  const [phase, setPhase] = useState("intro"); // intro, aiming, shooting, result, done
  const [round, setRound] = useState(0);
  const [goals, setGoals] = useState(0);
  const [streak, setStreak] = useState(0);
  const [results, setResults] = useState([]); // {goal: bool, zone, keeperZone}
  const [chosenZone, setChosenZone] = useState(null);
  const [keeperZone, setKeeperZone] = useState(null);
  const [lastGoal, setLastGoal] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const startGame = () => {
    setPhase("aiming");
    setRound(0);
    setGoals(0);
    setStreak(0);
    setResults([]);
  };

  const shoot = (zoneId) => {
    if (phase !== "aiming") return;
    setChosenZone(zoneId);
    const kZone = Math.floor(Math.random() * 6);
    setKeeperZone(kZone);
    setPhase("shooting");
    timerRef.current = setTimeout(() => {
      const isGoal = kZone !== zoneId;
      setLastGoal(isGoal);
      setResults((r) => [...r, { goal: isGoal, zone: zoneId, keeperZone: kZone }]);
      if (isGoal) {
        setGoals((g) => g + 1);
        setStreak((s) => s + 1);
      } else {
        setStreak(0);
      }
      setPhase("result");
    }, 900);
  };

  const nextRound = () => {
    if (round + 1 >= MAX_ROUNDS) {
      setPhase("done");
    } else {
      setRound((r) => r + 1);
      setChosenZone(null);
      setKeeperZone(null);
      setLastGoal(null);
      setPhase("aiming");
    }
  };

  const calcAura = (goalCount, maxStreak) => {
    let base = goalCount * 120;
    if (goalCount === MAX_ROUNDS) base += 400; // perfect bonus
    const streakBonus = maxStreak * 30;
    return base + streakBonus;
  };

  // Compute best consecutive streak from results
  let curStreak = 0;
  let bestStreak = 0;
  results.forEach((r) => {
    if (r.goal) { curStreak++; bestStreak = Math.max(bestStreak, curStreak); }
    else curStreak = 0;
  });

  if (phase === "intro") {
    return (
      <div className="text-center py-8 px-4">
        <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors mx-auto">
          <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
        </button>
        <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring" }}
          className="text-7xl mb-4">⚽</motion.div>
        <h2 className="text-3xl font-black mb-2 bg-gradient-to-r from-yellow-400 via-green-500 to-yellow-400 bg-clip-text text-transparent">
          PÊNALTIS DA COPA
        </h2>
        <p className="text-muted-foreground text-sm mb-1">5 cobranças. Escolha o canto e marque gols!</p>
        <p className="text-xs text-yellow-400 mb-8">🏅 Gols consecutivos valem bônus de aura!</p>
        <Button onClick={startGame} className="bg-gradient-to-r from-yellow-500 to-green-500 hover:opacity-90 text-black font-black">
          ⚽ Chutar!
        </Button>
      </div>
    );
  }

  if (phase === "done") {
    const aura = calcAura(goals, bestStreak);
    const perfect = goals === MAX_ROUNDS;
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-6xl mb-4">{perfect ? "🏆" : goals >= 3 ? "⚽" : "🥅"}</div>
        <h2 className="text-3xl font-black mb-1">
          {perfect ? "GOLAÇO TOTAL!" : goals >= 3 ? "Bom jogo!" : goals >= 1 ? "Treine mais!" : "Pra fora!"}
        </h2>
        <p className="text-muted-foreground mb-2">{goals} de {MAX_ROUNDS} gols marcados</p>
        <p className="text-yellow-400 text-sm mb-4">🔥 Melhor sequência: {bestStreak} gols</p>
        <div className="flex gap-2 justify-center mb-4">
          {results.map((r, i) => (
            <span key={i} className={`text-xs px-2 py-1 rounded-lg border ${r.goal ? "bg-green-500/20 border-green-500/40 text-green-400" : "bg-red-500/20 border-red-500/40 text-red-400"}`}>
              {r.goal ? "GOL" : "DEF"}
            </span>
          ))}
        </div>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="text-center py-4 px-4">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors mx-auto">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Sair</span>
      </button>

      <div className="flex items-center justify-center gap-2 mb-3">
        <Target className="w-4 h-4 text-yellow-400" />
        <h2 className="text-xl font-black bg-gradient-to-r from-yellow-400 to-green-500 bg-clip-text text-transparent">PÊNALTIS DA COPA</h2>
      </div>
      <div className="flex items-center justify-center gap-4 mb-4 text-sm">
        <span className="font-bold">Cobrança {round + 1}/{MAX_ROUNDS}</span>
        <span className="text-green-400 font-bold">⚽ {goals} gols</span>
        {streak >= 2 && <span className="text-yellow-400 font-black animate-pulse">🔥 x{streak}</span>}
      </div>

      {/* Goal */}
      <div className="relative mx-auto w-72 h-48 bg-gradient-to-b from-green-600/30 to-green-800/40 rounded-t-3xl border-4 border-white/80 border-b-0 overflow-hidden">
        {/* Net pattern */}
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
          backgroundSize: "20px 20px"
        }} />

        {/* Goalkeeper */}
        <AnimatePresence>
          {keeperZone !== null && (
            <motion.div
              key={`keeper-${keeperZone}-${round}`}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              className={`absolute ${ZONES[keeperZone].x} ${ZONES[keeperZone].y} -translate-x-1/2 -translate-y-1/2 text-4xl`}
            >
              🧤
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ball */}
        <AnimatePresence>
          {chosenZone !== null && phase !== "aiming" && (
            <motion.div
              key={`ball-${round}`}
              initial={{ x: 0, y: 100, opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 0.6 }}
              transition={{ duration: 0.7, ease: "easeIn" }}
              className={`absolute ${ZONES[chosenZone].x} ${ZONES[chosenZone].y} -translate-x-1/2 -translate-y-1/2 text-3xl`}
            >
              ⚽
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result flash */}
        <AnimatePresence>
          {phase === "result" && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <span className={`text-5xl font-black ${lastGoal ? "text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" : "text-red-400"}`}>
                {lastGoal ? "GOL!" : "DEFENDEU!"}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Zone selector */}
      {phase === "aiming" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
          <p className="text-sm text-muted-foreground mb-3">Escolha onde chutar:</p>
          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
            {ZONES.map((z) => (
              <motion.button
                key={z.id}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => shoot(z.id)}
                className="h-14 rounded-xl bg-card border-2 border-yellow-500/40 hover:border-yellow-400 hover:bg-yellow-500/10 text-2xl font-black text-yellow-400 transition-all"
              >
                {z.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {phase === "result" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <Button onClick={nextRound} className="bg-gradient-to-r from-yellow-500 to-green-500 text-black font-black">
            {round + 1 >= MAX_ROUNDS ? "Ver Resultado 🏆" : "Próxima Cobrança ⚽"}
          </Button>
        </motion.div>
      )}
    </div>
  );
}