import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RefreshCw, Star, Trophy, Users } from "lucide-react";
import {
  POSITIONS_ORDER,
  POSITION_LABELS,
  TOURNAMENTS,
  DRAFT_REROLLS,
  makeCandidates,
  getTeamRating,
  getChemistry,
  simulateTournament,
  calculateAura,
  ratingColor,
} from "@/lib/copaDraft";

const ROWS = [
  { pos: "ATA", slots: 3 },
  { pos: "MEI", slots: 3 },
  { pos: "DEF", slots: 4 },
  { pos: "GOL", slots: 1 },
];

export default function CopaDraft({ onComplete, onBack }) {
  const [phase, setPhase] = useState("intro"); // intro | draft | tournament | result
  const [picks, setPicks] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [rerolls, setRerolls] = useState(DRAFT_REROLLS);
  const [tournament, setTournament] = useState(null);
  const [sim, setSim] = useState(null);
  const [revealed, setRevealed] = useState(0);

  const currentPos = POSITIONS_ORDER[picks.length] || null;
  const rating = getTeamRating(picks);
  const chem = getChemistry(picks);

  // Revela os jogos do campeonato um por um
  useEffect(() => {
    if (phase !== "result" || !sim) return;
    if (revealed >= sim.matches.length) return;
    const t = setTimeout(() => setRevealed((r) => r + 1), 650);
    return () => clearTimeout(t);
  }, [phase, sim, revealed]);

  const startDraft = () => {
    setPicks([]);
    setRerolls(DRAFT_REROLLS);
    setTournament(null);
    setSim(null);
    setCandidates(makeCandidates(POSITIONS_ORDER[0], []));
    setPhase("draft");
  };

  const pickPlayer = (p) => {
    const next = [...picks, p];
    setPicks(next);
    if (next.length >= POSITIONS_ORDER.length) {
      setCandidates([]);
      setPhase("tournament");
    } else {
      setCandidates(makeCandidates(POSITIONS_ORDER[next.length], next.map((x) => x.id)));
    }
  };

  const reroll = () => {
    if (rerolls <= 0 || !currentPos) return;
    setCandidates(makeCandidates(currentPos, picks.map((p) => p.id)));
    setRerolls((r) => r - 1);
  };

  const chooseTournament = (t) => {
    setTournament(t);
    setSim(simulateTournament(picks, t));
    setRevealed(0);
    setPhase("result");
  };

  const backBtn = (
    <button
      onClick={onBack}
      className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-5 transition-colors mx-auto"
    >
      <ArrowLeft className="w-4 h-4" />
      <span className="text-sm">Voltar</span>
    </button>
  );

  /* ------------------------------- INTRO ------------------------------- */
  if (phase === "intro") {
    return (
      <div className="text-center py-8 px-4">
        {backBtn}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 180 }}
          className="text-7xl mb-4"
        >
          🏟️
        </motion.div>
        <h2 className="text-3xl font-black mb-2 bg-gradient-to-r from-yellow-400 via-green-400 to-blue-400 bg-clip-text text-transparent">
          DRAFT DA COPA
        </h2>
        <p className="text-muted-foreground text-sm mb-1">Monte seu time com 11 craques.</p>
        <p className="text-muted-foreground text-sm mb-1">Depois escolha o campeonato para disputar.</p>
        <p className="text-xs text-yellow-400 mb-8">⭐ Craques melhores e química de país aumentam sua força!</p>
        <Button
          onClick={startDraft}
          className="bg-gradient-to-r from-yellow-500 to-green-500 hover:opacity-90 text-black font-black"
        >
          ⚽ Iniciar Draft
        </Button>
      </div>
    );
  }

  /* ------------------------------- DRAFT ------------------------------- */
  if (phase === "draft") {
    const posInfo = POSITION_LABELS[currentPos];
    return (
      <div className="max-w-md mx-auto px-4 pb-8">
        {backBtn}

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <h2 className="text-lg font-black">DRAFT • {picks.length + 1}/{POSITIONS_ORDER.length}</h2>
          </div>
          <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
            Força {rating || "--"}
          </span>
        </div>

        {/* Campo com o time montado */}
        <div className="relative rounded-3xl bg-gradient-to-b from-emerald-700/40 via-emerald-800/30 to-emerald-900/50 border border-emerald-500/30 p-4 mb-4">
          <div className="absolute inset-x-4 top-1/2 h-px bg-white/10" />
          {ROWS.map((row) => {
            const filled = picks.filter((p) => p.pos === row.pos);
            const activeRow = currentPos === row.pos;
            return (
              <div key={row.pos} className="relative flex justify-center gap-2 mb-3 last:mb-0">
                {Array.from({ length: row.slots }).map((_, i) => {
                  const p = filled[i];
                  return (
                    <div
                      key={i}
                      className={`w-16 h-16 rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                        p
                          ? "bg-card/90 border-emerald-400/60"
                          : activeRow
                          ? "border-yellow-400 border-dashed bg-yellow-400/10 animate-pulse"
                          : "border-white/15 border-dashed bg-black/20"
                      }`}
                    >
                      {p ? (
                        <>
                          <span className="text-lg leading-none">{p.flag}</span>
                          <span className={`text-[11px] font-black leading-none mt-0.5 ${ratingColor(p.rating)}`}>
                            {p.rating}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm">{activeRow ? POSITION_LABELS[row.pos].emoji : "—"}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Escolha do jogador */}
        <div className="flex items-center justify-between mb-2 px-1">
          <p className="text-sm font-bold">
            {posInfo.emoji} Escolha um {posInfo.label}
          </p>
          <button
            onClick={reroll}
            disabled={rerolls <= 0}
            className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border transition-all ${
              rerolls > 0
                ? "border-primary/40 text-primary hover:bg-primary/10"
                : "border-border text-muted-foreground/50 cursor-not-allowed"
            }`}
          >
            <RefreshCw className="w-3 h-3" />
            {rerolls}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <AnimatePresence mode="popLayout">
            {candidates.map((c) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => pickPlayer(c)}
                className="rounded-2xl border-2 border-border bg-card hover:border-primary/60 hover:bg-primary/5 p-3 text-center transition-all"
              >
                <span className="text-2xl block mb-1">{c.flag}</span>
                <p className="text-[11px] font-bold leading-tight min-h-[26px]">{c.name}</p>
                <p className={`text-xl font-black ${ratingColor(c.rating)}`}>{c.rating}</p>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  /* ---------------------------- CAMPEONATO ---------------------------- */
  if (phase === "tournament") {
    const topFlag = chem.flag;
    return (
      <div className="max-w-md mx-auto px-4 pb-8">
        {backBtn}

        <div className="text-center mb-4">
          <h2 className="text-2xl font-black mb-1">Time pronto! 🎉</h2>
          <p className="text-sm text-muted-foreground">Escolha o campeonato para disputar</p>
        </div>

        {/* Resumo do time */}
        <div className="rounded-2xl border border-border bg-card p-4 mb-4">
          <div className="flex items-center justify-around text-center">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Força do time</p>
              <p className={`text-2xl font-black ${ratingColor(rating)}`}>{rating}</p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Química</p>
              <p className="text-2xl font-black text-primary">
                {chem.bonus > 0 ? `+${chem.bonus}` : "0"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {chem.count > 1 ? `${topFlag} ×${chem.count}` : "sem dupla"}
              </p>
            </div>
            <div className="w-px h-10 bg-border" />
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Jogadores</p>
              <p className="flex items-center justify-center gap-1 text-2xl font-black">
                <Users className="w-4 h-4" /> 11
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {TOURNAMENTS.map((t, i) => (
            <motion.button
              key={t.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => chooseTournament(t)}
              className="relative w-full text-left rounded-2xl border-2 border-border bg-card hover:border-primary/60 p-4 transition-all overflow-hidden"
            >
              <div className={`absolute top-0 right-0 w-28 h-28 bg-gradient-to-br ${t.color} opacity-10 rounded-bl-full`} />
              <div className="relative flex items-center gap-3">
                <span className="text-3xl">{t.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground leading-snug">{t.desc}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-0.5">
                      {Array.from({ length: t.stars }).map((_, s) => (
                        <Star key={s} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      ))}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{t.difficulty}</span>
                  </div>
                </div>
                <span className="text-right shrink-0">
                  <span className="block text-xs font-black text-yellow-400">×{t.rewardMult}</span>
                  <span className="text-[10px] text-muted-foreground">aura</span>
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  /* ------------------------------ RESULTADO ------------------------------ */
  const done = revealed >= sim.matches.length;
  const aura = calculateAura(sim, tournament);
  const shown = sim.matches.slice(0, revealed);
  const lastMatch = sim.matches[sim.matches.length - 1];

  let verdictEmoji = "🏆";
  let verdictTitle = `CAMPEÃO DA ${tournament.name.toUpperCase()}!`;
  if (!sim.champion) {
    if (!sim.advanced) {
      verdictEmoji = "😤";
      verdictTitle = "Eliminado na Fase de Grupos";
    } else {
      verdictEmoji = "🥲";
      verdictTitle = `Eliminado nas ${lastMatch.stage}`;
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 pb-8">
      <div className="flex items-center justify-center gap-2 mb-4">
        <span className="text-2xl">{tournament.emoji}</span>
        <h2 className="text-xl font-black">{tournament.name}</h2>
      </div>

      <div className="space-y-2 mb-4">
        {shown.map((m, i) => {
          const isPens = m.knockout && m.gf === m.ga;
          const won = m.gf > m.ga || (isPens && m.pensWin === true);
          const drew = !isPens && m.gf === m.ga;
          const label = isPens ? (m.pensWin ? "Vitória (pên)" : "Derrota (pên)") : won ? "Vitória" : drew ? "Empate" : "Derrota";
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                won
                  ? "border-green-500/40 bg-green-500/10"
                  : drew
                  ? "border-yellow-500/40 bg-yellow-500/10"
                  : "border-red-500/40 bg-red-500/10"
              }`}
            >
              <span className="text-lg">{won ? "🟢" : drew ? "🟡" : "🔴"}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold">{m.stage}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  vs {m.oppFlag} {m.opp} <span className="opacity-60">({m.oppRating})</span>
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-black text-sm tabular-nums">{m.gf} - {m.ga}</p>
                <p className="text-[10px] text-muted-foreground">{label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {done && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`rounded-2xl border-2 p-5 text-center ${
              sim.champion
                ? "border-yellow-400 bg-gradient-to-b from-yellow-500/20 to-amber-500/5"
                : "border-border bg-card"
            }`}
          >
            <motion.div
              animate={sim.champion ? { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-5xl mb-2"
            >
              {verdictEmoji}
            </motion.div>
            <p className="font-black text-lg mb-1">{verdictTitle}</p>
            <p className="text-xs text-muted-foreground mb-2">
              {sim.wins}V • {sim.draws}E • {sim.goalsFor} gols marcados • Força {sim.rating}
            </p>
            <p className="text-2xl font-black text-primary mb-4">+{aura} AURA</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={startDraft}>Novo Draft</Button>
              <Button
                onClick={() => onComplete(aura)}
                className="bg-gradient-to-r from-yellow-500 to-green-500 text-black font-black hover:opacity-90"
              >
                Coletar Aura
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!done && (
        <p className="text-center text-xs text-muted-foreground animate-pulse">Jogando o campeonato... ⚽</p>
      )}
    </div>
  );
}