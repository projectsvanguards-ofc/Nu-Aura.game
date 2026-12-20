import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrentEvent } from "../lib/dynamicEvents";

export default function DynamicEventBanner() {
  const [event, setEvent] = useState(getCurrentEvent());
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setEvent(getCurrentEvent());
  }, []);

  if (!event) return null;

  return (
    <div className="max-w-md mx-auto px-4 mt-3">
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, height: 0 }}
            className={`relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r ${event.color} shadow-lg ${event.glow}`}
          >
            <div className="absolute -top-6 -right-6 text-7xl opacity-20 select-none">{event.emoji}</div>
            <div className="relative flex items-center gap-3 px-4 py-3">
              <motion.div
                animate={{ rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-3xl"
              >
                {event.emoji}
              </motion.div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black uppercase tracking-wider text-white/80">{event.dayLabel} • Evento ativo</p>
                <p className="font-black text-white text-sm leading-tight">{event.name}</p>
                <p className="text-xs text-white/90 leading-tight">{event.description}</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="shrink-0 w-6 h-6 rounded-full bg-black/20 text-white/80 hover:bg-black/40 text-xs font-bold flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${event.color} text-white text-xs font-bold shadow-lg ${event.glow}`}
        >
          {event.emoji} {event.name} — ver evento
        </button>
      )}
    </div>
  );
}