import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentCycle, getTimeOfDay } from "../lib/dayNightCycle";

export default function DayNightBanner() {
  const [open, setOpen] = useState(true);
  const cycle = getCurrentCycle();
  const period = getTimeOfDay();

  return (
    <div className="max-w-md mx-auto px-4 py-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            onClick={() => setOpen(false)}
            className={`relative overflow-hidden rounded-2xl border border-border bg-gradient-to-r ${cycle.tint} px-4 py-3 cursor-pointer`}
          >
            <div className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: period === "day" ? [0, 10, 0] : [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="text-3xl"
              >
                {cycle.emoji}
              </motion.span>
              <div className="flex-1">
                <p className="text-sm font-black">{cycle.label}</p>
                <p className="text-xs text-muted-foreground">{cycle.desc}</p>
              </div>
              <span className={`text-sm font-black ${cycle.auraMult >= 1 ? "text-green-400" : "text-red-400"}`}>
                {cycle.auraMult >= 1 ? "+" : ""}{Math.round((cycle.auraMult - 1) * 100)}%
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && (
        <button onClick={() => setOpen(true)} className="text-xs text-muted-foreground flex items-center gap-1">
          {cycle.emoji} Ciclo: {cycle.label}
        </button>
      )}
    </div>
  );
}