import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft } from "lucide-react";

const TUTORIAL_KEY = "nuaura_tutorial_done";

const STEPS = [
  {
    emoji: "✨",
    title: "Bem-vindo ao NuAura!",
    desc: "Aqui você ganha Aura jogando minigames, completa conquistas e sobe de nível. Quanto mais você joga, mais poderoso fica!",
  },
  {
    emoji: "🎮",
    title: "Jogos e Recompensas",
    desc: "Toque em 'GANHAR AURA' para ver 18 jogos diferentes. Cada jogo te dá Aura e XP ao completar. Quanto melhor seu desempenho, mais você ganha!",
  },
  {
    emoji: "⬆️",
    title: "Níveis e XP",
    desc: "Conforme você ganha XP, sobe de nível — de Novato até Deus da Aura! A barra no topo mostra seu progresso.",
  },
  {
    emoji: "🎁",
    title: "Bônus Diário",
    desc: "Volte todo dia para coletar seu bônus diário! Quanto mais dias consecutivos, maior a recompensa. Sequências de 7 dias dão 500 Aura!",
  },
  {
    emoji: "🏆",
    title: "Conquistas",
    desc: "Complete desafios especiais para desbloquear conquistas e ganhar bônus de Aura. Tente todas elas!",
  },
  {
    emoji: "🛒",
    title: "Loja de Aura",
    desc: "Gaste sua Aura na loja para comprar avatares, títulos e temas exclusivos. Acesse pelo menu no topo.",
  },
  {
    emoji: "👥",
    title: "Social",
    desc: "Adicione amigos, veja seus rankings e compare sua Aura! Encontre outros jogadores em 'Perfil > Amigos'.",
  },
];

export function shouldShowTutorial() {
  return !localStorage.getItem(TUTORIAL_KEY);
}

export function markTutorialDone() {
  localStorage.setItem(TUTORIAL_KEY, "1");
}

export default function Tutorial({ onClose }) {
  const [step, setStep] = useState(0);
  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const handleClose = () => {
    markTutorialDone();
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
    >
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.25 }}
        className="bg-card border border-border rounded-3xl p-7 w-full max-w-sm relative"
      >
        <button onClick={handleClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
          <X className="w-5 h-5" />
        </button>

        {/* Progress dots */}
        <div className="flex gap-1.5 mb-6 justify-center">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-6 bg-primary" : "w-1.5 bg-border"}`} />
          ))}
        </div>

        <div className="text-center">
          <div className="text-6xl mb-4">{current.emoji}</div>
          <h2 className="text-xl font-black mb-3">{current.title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{current.desc}</p>
        </div>

        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 px-4 py-3 rounded-xl bg-secondary text-sm font-bold"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
          )}
          <button
            onClick={isLast ? handleClose : () => setStep((s) => s + 1)}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl bg-primary text-primary-foreground font-black"
          >
            {isLast ? "🚀 Começar!" : (<>Próximo <ChevronRight className="w-4 h-4" /></>)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}