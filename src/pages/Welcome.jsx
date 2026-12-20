import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, UserPlus, Ghost, LogIn, Zap, Trophy, Brain, GraduationCap } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import WelcomeTutorial from "@/components/WelcomeTutorial";

export default function Welcome() {
  const { navigateToLogin, playAsGuest } = useAuth();
  const [showTutorial, setShowTutorial] = useState(false);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col items-center justify-center px-6">
      {/* Background glow orbs */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute top-[-80px] left-[-60px] w-64 h-64 rounded-full bg-primary/30 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 7, repeat: Infinity }}
        className="absolute bottom-[-100px] right-[-80px] w-72 h-72 rounded-full bg-accent/25 blur-3xl"
      />

      {/* Floating particles */}
      {["✨", "🔮", "⚡", "🏆", "🧠", "🗿"].map((emoji, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl opacity-20 select-none"
          initial={{ y: 0, x: 0 }}
          animate={{ y: [0, -30, 0], x: [0, 15, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.4 }}
          style={{ top: `${15 + i * 12}%`, left: `${8 + i * 14}%` }}
        >
          {emoji}
        </motion.div>
      ))}

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex flex-col items-center mb-8"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-2xl shadow-primary/40 mb-4"
        >
          <Sparkles className="w-10 h-10 text-white" />
        </motion.div>
        <h1 className="text-5xl font-black tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          NuAura
        </h1>
        <p className="text-muted-foreground text-sm mt-2 text-center max-w-xs">
          Jogue, colecione cartas de memes e suba no ranking da aura
        </p>
      </motion.div>

      {/* Feature pills */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="relative z-10 flex gap-2 mb-8"
      >
        {[
          { icon: Zap, label: "20 jogos" },
          { icon: Brain, label: "Cartas raras" },
          { icon: Trophy, label: "Ranking" },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-1.5 bg-card/60 backdrop-blur border border-border rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground">
            <f.icon className="w-3.5 h-3.5 text-primary" />
            {f.label}
          </div>
        ))}
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative z-10 w-full max-w-sm space-y-3"
      >
        <button
          onClick={navigateToLogin}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-black text-base shadow-xl shadow-primary/30 hover:opacity-95 active:scale-[0.98] transition-all"
        >
          <UserPlus className="w-5 h-5" />
          Criar Conta
        </button>

        <button
          onClick={playAsGuest}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-card border border-border text-foreground font-bold text-base hover:border-primary/50 active:scale-[0.98] transition-all"
        >
          <Ghost className="w-5 h-5 text-primary" />
          Jogar como Convidado
        </button>

        <button
          onClick={navigateToLogin}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <LogIn className="w-4 h-4" />
          Já tenho conta — Entrar
        </button>
      </motion.div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        onClick={() => setShowTutorial(true)}
        className="relative z-10 flex items-center gap-2 mt-6 text-sm font-bold text-primary/80 hover:text-primary transition-colors"
      >
        <GraduationCap className="w-4 h-4" />
        Ver Tutorial Interativo
      </motion.button>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="relative z-10 text-[11px] text-muted-foreground/60 mt-3 text-center max-w-xs"
      >
        No modo convidado seu progresso fica salvo apenas neste dispositivo. Crie uma conta para sincronizar e competir no ranking.
      </motion.p>

      <AnimatePresence>
        {showTutorial && <WelcomeTutorial onClose={() => setShowTutorial(false)} />}
      </AnimatePresence>
    </div>
  );
}