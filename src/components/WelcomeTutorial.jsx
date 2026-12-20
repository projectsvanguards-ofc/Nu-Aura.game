import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, ChevronLeft, Check } from "lucide-react";

const STEPS = [
  {
    type: "info",
    emoji: "👋",
    title: "Bem-vindo ao NuAura!",
    desc: "Em 1 minuto você vai aprender a ganhar sua primeira Aura e trocar cartas. Vamos lá?",
  },
  {
    type: "farm",
    emoji: "✨",
    title: "Farme sua primeira Aura",
    desc: "Toque no botão brilhante abaixo para 'jogar' e ganhar Aura. Cada partida real te recompensa assim!",
  },
  {
    type: "trade",
    emoji: "🔄",
    title: "Troque cartas com outros jogadores",
    desc: "No Perfil > Mercado você pode oferecer uma carta e pedir outra em troca. Aceite a troca abaixo para ver como funciona.",
  },
  {
    type: "done",
    emoji: "🚀",
    title: "Pronto para começar!",
    desc: "Agora é com você: jogue, colecione e suba no ranking. Crie sua conta ou jogue como convidado!",
  },
];

export default function WelcomeTutorial({ onClose }) {
  const [step, setStep] = useState(0);
  const [farmClicks, setFarmClicks] = useState(0);
  const [farmAura, setFarmAura] = useState(0);
  const [tradeOffered, setTradeOffered] = useState(false);
  const [tradeDone, setTradeDone] = useState(false);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const farmComplete = farmClicks >= 3;

  const farmClick = () => {
    const gain = 10 + Math.floor(Math.random() * 40);
    setFarmAura((a) => a + gain);
    setFarmClicks((c) => c + 1);
  };

  const acceptTrade = () => {
    setTradeDone(true);
  };

  const canAdvance = current.type !== "farm" || farmComplete;
  const canAdvanceTrade = current.type !== "trade" || tradeDone;

  const next = () => {
    if (isLast) {
      onClose();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
    >
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.25 }}
        className="bg-card border border-border rounded-3xl p-7 w-full max-w-sm relative"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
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

        {/* INTERACTIVE: FARM */}
        {current.type === "farm" && (
          <div className="mt-6">
            <div className="flex items-center justify-between bg-primary/10 border border-primary/30 rounded-xl px-4 py-3 mb-4">
              <span className="text-sm font-bold text-primary">Sua Aura</span>
              <span className="text-lg font-black text-primary">✨ {farmAura}</span>
            </div>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={farmClick}
              disabled={farmComplete}
              className={`w-full py-5 rounded-2xl font-black text-base shadow-lg transition-all ${
                farmComplete
                  ? "bg-green-500/20 text-green-400 border border-green-500/40"
                  : "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-primary/30 animate-pulse-glow"
              }`}
            >
              {farmComplete ? `✅ ${farmClicks} partidas jogadas!` : "🎮 JOGAR E GANHAR AURA"}
            </motion.button>
            <p className="text-xs text-center text-muted-foreground mt-2">
              {farmComplete ? "Perfeito! É assim que você farma." : `Toque ${3 - farmClicks}x para completar`}
            </p>
          </div>
        )}

        {/* INTERACTIVE: TRADE */}
        {current.type === "trade" && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-center gap-3">
              {/* Your offered card */}
              <div className={`rounded-xl border-2 p-3 text-center w-24 ${tradeOffered ? "border-blue-500 bg-blue-500/10" : "border-border bg-secondary/40"}`}>
                <div className="text-3xl">🐕</div>
                <div className="text-[10px] font-bold mt-0.5">Doge</div>
                <div className="text-[9px] text-muted-foreground">sua oferta</div>
              </div>
              <motion.div
                animate={{ x: [-4, 4, -4] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="text-xl"
              >
                🔄
              </motion.div>
              {/* Wanted card */}
              <div className={`rounded-xl border-2 p-3 text-center w-24 ${tradeDone ? "border-green-500 bg-green-500/10" : "border-border bg-secondary/40"}`}>
                <div className="text-3xl">🐸</div>
                <div className="text-[10px] font-bold mt-0.5">Pepe</div>
                <div className="text-[9px] text-muted-foreground">você recebe</div>
              </div>
            </div>
            {!tradeDone ? (
              <button
                onClick={acceptTrade}
                className="w-full py-3.5 rounded-2xl font-black bg-primary text-primary-foreground hover:bg-primary/90 transition-all"
              >
                ✅ Aceitar Troca
              </button>
            ) : (
              <div className="w-full py-3.5 rounded-2xl font-black bg-green-500/20 text-green-400 border border-green-500/40 text-center">
                <Check className="w-4 h-4 inline mr-1" /> Troca realizada!
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 px-4 py-3 rounded-xl bg-secondary text-sm font-bold"
            >
              <ChevronLeft className="w-4 h-4" /> Voltar
            </button>
          )}
          <button
            onClick={next}
            disabled={!canAdvance || !canAdvanceTrade}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl bg-primary text-primary-foreground font-black disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            {isLast ? "🚀 Entendi!" : (<>Próximo <ChevronRight className="w-4 h-4" /></>)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}