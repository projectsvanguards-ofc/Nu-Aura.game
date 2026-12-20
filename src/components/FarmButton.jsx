import { motion } from "framer-motion";
import { Zap } from "lucide-react";

export default function FarmButton({ onClick }) {
  return (
    <div className="flex justify-center py-6">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
        className="relative group px-10 py-5 rounded-2xl bg-primary text-primary-foreground font-bold text-xl tracking-wide animate-pulse-glow transition-all duration-300"
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 via-violet-500 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <span className="relative flex items-center gap-3">
          <Zap className="w-6 h-6" />
          FARM AURA
          <Zap className="w-6 h-6" />
        </span>
      </motion.button>
    </div>
  );
}