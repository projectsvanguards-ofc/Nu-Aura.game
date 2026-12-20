import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function AuraBalance({ aura }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-10"
    >
      <p className="text-muted-foreground text-sm tracking-widest uppercase mb-2">
        Seu saldo de Aura
      </p>
      <div className="flex items-center justify-center gap-3">
        <Sparkles className="w-8 h-8 text-primary" />
        <motion.span
          key={aura}
          initial={{ scale: 1.3, color: "hsl(270 100% 70%)" }}
          animate={{ scale: 1, color: "hsl(270 20% 95%)" }}
          className="text-6xl md:text-7xl font-black tracking-tight"
        >
          {aura.toLocaleString("pt-BR")}
        </motion.span>
      </div>
      <p className="text-primary font-medium mt-2 text-lg">✨ AURA</p>
    </motion.div>
  );
}