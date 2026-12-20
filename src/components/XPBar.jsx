import { motion, AnimatePresence } from "framer-motion";
import { getLevelInfo } from "../lib/xpSystem";

export default function XPBar({ xp, levelUpFlash }) {
  const { current, next, progress } = getLevelInfo(xp);

  return (
    <div className="px-4 pt-3 pb-1 max-w-md mx-auto">
      {/* Level badge + title */}
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${current.color} flex items-center justify-center text-sm font-black text-white shadow-lg`}>
            {current.level}
          </div>
          <div>
            <span className="text-xs font-black text-foreground">{current.emoji} {current.title}</span>
            {levelUpFlash && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="ml-2 text-xs font-bold text-yellow-400"
              >
                ▲ Subiu de nível!
              </motion.span>
            )}
          </div>
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          {xp.toLocaleString("pt-BR")} XP
          {next && <span className="text-muted-foreground/60"> / {next.xpRequired.toLocaleString("pt-BR")}</span>}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${current.color}`}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      </div>

      {next && (
        <div className="flex justify-end mt-1">
          <span className="text-[10px] text-muted-foreground">
            Próximo: {next.emoji} {next.title} (nível {next.level})
          </span>
        </div>
      )}
    </div>
  );
}