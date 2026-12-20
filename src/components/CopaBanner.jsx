import { motion } from "framer-motion";

export default function CopaBanner({ onPlay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto px-4 py-2"
    >
      <div className="relative overflow-hidden rounded-2xl border border-yellow-500/50 bg-gradient-to-r from-green-600 via-yellow-500 to-green-600 p-4 shadow-lg">
        {/* Animated ball */}
        <motion.div
          animate={{ rotate: 360, x: [0, 8, 0] }}
          transition={{ rotate: { duration: 4, repeat: Infinity, ease: "linear" }, x: { duration: 2, repeat: Infinity } }}
          className="absolute -right-2 -top-2 text-4xl opacity-30"
        >
          ⚽
        </motion.div>
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute -left-3 bottom-1 text-3xl opacity-20"
        >
          🏆
        </motion.div>

        <div className="relative z-10 flex items-center gap-3">
          <motion.span
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-3xl"
          >
            ⚽
          </motion.span>
          <div className="flex-1 text-left">
            <h3 className="text-black font-black text-sm uppercase tracking-wide leading-tight">
              Evento da Copa!
            </h3>
            <p className="text-black/80 text-xs font-bold">
              Pênaltis temáticos · Cartas raras · +1500 aura
            </p>
          </div>
          <button
            onClick={onPlay}
            className="bg-black text-yellow-400 font-black text-xs px-4 py-2 rounded-xl hover:bg-black/80 transition-all whitespace-nowrap"
          >
            JOGAR ▶
          </button>
        </div>
      </div>
    </motion.div>
  );
}