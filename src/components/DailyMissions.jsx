import { motion } from "framer-motion";
import { CheckCircle2, Circle, Zap } from "lucide-react";

export const MISSIONS = [
  {
    id: "play_3",
    label: "Jogar 3 minigames",
    description: "Complete qualquer 3 partidas hoje",
    target: 3,
    reward: 300,
    emoji: "🎮",
    trackKey: "gamesPlayed",
  },
  {
    id: "click_100",
    label: "Speed Click: 100+ cliques",
    description: "Alcance 100 cliques no Speed Click",
    target: 1,
    reward: 200,
    emoji: "⚡",
    trackKey: "clickRecord",
  },
  {
    id: "quiz_4",
    label: "Meme Quiz: 4+ acertos",
    description: "Acerte 4 ou mais no Meme Quiz",
    target: 1,
    reward: 150,
    emoji: "🧠",
    trackKey: "quizBest",
  },
  {
    id: "slots_win",
    label: "Emoji Slots: 1 match",
    description: "Consiga pelo menos um match nos slots",
    target: 1,
    reward: 100,
    emoji: "🎰",
    trackKey: "slotsWins",
  },
];

const DIFFICULTY = { 100: "Fácil", 150: "Médio", 200: "Médio", 300: "Difícil" };
const DIFFICULTY_COLOR = {
  "Fácil": "text-green-400 bg-green-500/10 border-green-500/30",
  "Médio": "text-yellow-400 bg-yellow-500/10 border-yellow-500/30",
  "Difícil": "text-rose-400 bg-rose-500/10 border-rose-500/30",
};

export default function DailyMissions({ progress, onClaim }) {
  const getMissionProgress = (m) => {
    const val = progress[m.trackKey] || 0;
    return Math.min(val, m.target);
  };

  const isMissionComplete = (m) => getMissionProgress(m) >= m.target;
  const isClaimed = (m) => progress.claimed?.includes(m.id);

  return (
    <div className="max-w-md mx-auto px-4 pb-8 space-y-3">
      {MISSIONS.map((m, i) => {
        const done = isMissionComplete(m);
        const claimed = isClaimed(m);
        const prog = getMissionProgress(m);
        const diff = DIFFICULTY[m.reward] || "Médio";
        const diffColor = DIFFICULTY_COLOR[diff];
        const pct = m.target > 1 ? (prog / m.target) * 100 : done ? 100 : 0;

        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            whileTap={{ scale: claimed ? 1 : 0.98 }}
            className={`relative flex items-center gap-3 rounded-2xl border px-4 py-3.5 transition-all overflow-hidden ${
              claimed
                ? "border-primary/20 bg-primary/5"
                : done
                ? "border-primary/60 bg-primary/10 shadow-lg shadow-primary/10"
                : "border-border bg-card"
            }`}
          >
            {/* Glow effect for ready-to-claim */}
            {done && !claimed && (
              <motion.div
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-primary/5 pointer-events-none"
              />
            )}

            {/* Emoji with background */}
            <div className={`relative w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
              claimed ? "bg-secondary" : done ? "bg-primary/20" : "bg-secondary"
            }`}>
              {m.emoji}
              {done && !claimed && (
                <motion.div
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center"
                >
                  <span className="text-[8px] text-white font-black">!</span>
                </motion.div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 relative">
              <div className="flex items-center gap-2 mb-0.5">
                <p className={`font-bold text-sm ${claimed ? "line-through opacity-50" : ""}`}>{m.label}</p>
              </div>
              <p className="text-xs text-muted-foreground mb-1.5">{m.description}</p>

              {/* Progress bar + difficulty */}
              <div className="flex items-center gap-2">
                {m.target > 1 && (
                  <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.5 }}
                      className={`h-full rounded-full ${claimed ? "bg-primary/40" : "bg-gradient-to-r from-primary to-accent"}`}
                    />
                  </div>
                )}
                {m.target > 1 && (
                  <span className="text-[10px] font-bold text-muted-foreground shrink-0">{prog}/{m.target}</span>
                )}
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${diffColor}`}>
                  {diff}
                </span>
              </div>
            </div>

            {/* Reward + action */}
            <div className="flex flex-col items-end gap-1.5 shrink-0 relative">
              <div className="flex items-center gap-1">
                <span className="text-xs">✨</span>
                <span className={`text-sm font-black ${claimed ? "text-muted-foreground" : "text-yellow-400"}`}>
                  +{m.reward}
                </span>
              </div>
              {claimed ? (
                <CheckCircle2 className="w-6 h-6 text-primary" />
              ) : done ? (
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => onClaim(m)}
                  className="bg-primary text-primary-foreground text-xs font-black px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-md shadow-primary/30"
                >
                  <Zap className="w-3 h-3 fill-primary-foreground" />
                  Coletar
                </motion.button>
              ) : (
                <Circle className="w-6 h-6 text-muted-foreground/30" />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}