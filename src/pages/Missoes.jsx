import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Zap, Clock, Sparkles } from "lucide-react";
import DailyMissions, { MISSIONS } from "../components/DailyMissions";
import { getMissionProgress, claimMission } from "../lib/missions";
import { getAura, addAura } from "../lib/auraStore";
import MissionCompleteEffect from "../components/MissionCompleteEffect";

export default function Missoes() {
  const [data, setData] = useState(getMissionProgress);
  const [aura, setAura] = useState(getAura);
  const [completedMission, setCompletedMission] = useState(null);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const diff = tomorrow - now;
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setTimeLeft(`${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m`);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  const handleClaim = (m) => {
    addAura(m.reward);
    const newData = claimMission(m.id);
    setData(newData);
    setAura(getAura());
    const diff = m.reward >= 300 ? "Difícil" : m.reward >= 150 ? "Médio" : "Fácil";
    setCompletedMission({ reward: m.reward, difficulty: diff });
  };

  const handleClaimAll = () => {
    const ready = MISSIONS.filter((m) => {
      const val = data[m.trackKey] || 0;
      return val >= m.target && !data.claimed?.includes(m.id);
    });
    let totalReward = 0;
    let hasDifficult = false;
    let newData = data;
    ready.forEach((m) => {
      addAura(m.reward);
      totalReward += m.reward;
      if (m.reward >= 300) hasDifficult = true;
      newData = claimMission(m.id);
    });
    setData(newData);
    setAura(getAura());
    setCompletedMission({ reward: totalReward, difficulty: hasDifficult ? "Difícil" : "Médio" });
  };

  const totalClaimed = data.claimed?.length || 0;
  const totalRewards = MISSIONS.reduce((sum, m) => sum + m.reward, 0);
  const earnedRewards = MISSIONS.filter((m) => data.claimed?.includes(m.id)).reduce((sum, m) => sum + m.reward, 0);
  const readyCount = MISSIONS.filter((m) => {
    const val = data[m.trackKey] || 0;
    return val >= m.target && !data.claimed?.includes(m.id);
  }).length;
  const allDone = totalClaimed === MISSIONS.length;
  const progressPct = (totalClaimed / MISSIONS.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      {completedMission !== null && (
        <MissionCompleteEffect
          reward={completedMission.reward}
          difficulty={completedMission.difficulty}
          onDone={() => setCompletedMission(null)}
        />
      )}

      {/* Hero header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/25 via-accent/10 to-transparent" />
        <div className="absolute -top-8 -right-6 text-[120px] opacity-10 select-none">🎯</div>

        <header className="relative flex items-center justify-between px-6 py-4">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="text-xs font-bold bg-primary/20 text-primary px-3 py-1.5 rounded-full">
            {totalClaimed}/{MISSIONS.length} ✓
          </span>
        </header>

        <div className="relative px-6 pb-5 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
            className="text-5xl mb-2"
          >
            🎯
          </motion.div>
          <h1 className="text-2xl font-black mb-1">Desafio Diário</h1>
          <p className="text-sm text-muted-foreground">Complete missões e ganhe Aura</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="max-w-md mx-auto px-4 grid grid-cols-3 gap-3 -mt-1 mb-4">
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Sparkles className="w-3 h-3 text-yellow-400" />
            <p className="text-xs text-muted-foreground">Ganho</p>
          </div>
          <p className="text-base font-black text-yellow-400">{earnedRewards}</p>
          <p className="text-[10px] text-muted-foreground">de {totalRewards} ✨</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <span className="text-xs">✅</span>
            <p className="text-xs text-muted-foreground">Feitas</p>
          </div>
          <p className="text-base font-black text-primary">{totalClaimed}</p>
          <p className="text-[10px] text-muted-foreground">de {MISSIONS.length}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Clock className="w-3 h-3 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Reset</p>
          </div>
          <p className="text-sm font-black text-foreground">{timeLeft}</p>
          <p className="text-[10px] text-muted-foreground">até meia-noite</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="max-w-md mx-auto px-4 mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-muted-foreground">Progresso do dia</span>
          <span className="text-xs font-black text-primary">{Math.round(progressPct)}%</span>
        </div>
        <div className="h-3 rounded-full bg-secondary overflow-hidden relative">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent relative overflow-hidden"
          >
            {progressPct > 0 && progressPct < 100 && (
              <motion.div
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              />
            )}
          </motion.div>
        </div>
      </div>

      {/* Claim All button */}
      <AnimatePresence>
        {readyCount >= 2 && !allDone && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-md mx-auto px-4 mb-4"
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleClaimAll}
              className="w-full py-3 rounded-2xl font-black bg-gradient-to-r from-yellow-500 to-amber-500 text-black text-sm shadow-lg shadow-yellow-500/20 flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 fill-black" />
              COLETAR TODAS ({readyCount})
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All complete celebration */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto px-4 mb-4"
          >
            <div className="rounded-2xl bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border border-yellow-500/40 p-4 text-center">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-3xl mb-1"
              >
                🎉
              </motion.div>
              <p className="font-black text-sm text-yellow-400">Todas as missões concluídas!</p>
              <p className="text-xs text-muted-foreground">Volte amanhã para novos desafios</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mission list */}
      <div className="py-2">
        <DailyMissions progress={data} onClaim={handleClaim} />
      </div>
    </div>
  );
}