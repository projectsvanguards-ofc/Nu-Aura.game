import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";

const memeQuestions = [
  {
    meme: "🗿",
    question: "Qual é o significado desse meme?",
    options: ["Bruh moment", "Estou com fome", "Bom dia", "Tchau"],
    correct: 0,
    aura: 100,
  },
  {
    meme: "💀",
    question: "Quando alguém manda isso, significa que...",
    options: ["Está triste", "Morreu de rir", "Tá com medo", "Quer dormir"],
    correct: 1,
    aura: 50,
  },
  {
    meme: "🤡",
    question: "Esse emoji é usado quando alguém...",
    options: ["É engraçado", "Fez palhaçada / passou vergonha", "Vai ao circo", "Está feliz"],
    correct: 1,
    aura: 75,
  },
  {
    meme: "😭🙏",
    question: "A combo 😭🙏 significa...",
    options: ["Rezando triste", "Por favor, pelo amor de Deus", "Chorando na igreja", "Pedindo comida"],
    correct: 1,
    aura: 80,
  },
  {
    meme: "⠀⣞⢽⢪⢣⢣⢣⢫⡺⡁⡁⡀⡁\n⠀⠀⢀⢂⢪⠁⡁⡁⡁⡁⢐⠁\n⠀⢀⠐⡁⡁⡁⡁⡁⡁⠁⡁\n⠀⢀⢂⢪⠁🫵   ⠁\n⣢⢣⡁ zero bitches?",
    question: "Esse é o meme do...",
    options: ["Megamind - Zero Bitches", "Homem Aranha", "Shrek", "Among Us"],
    correct: 0,
    aura: 200,
  },
  {
    meme: "🧢",
    question: "Quando alguém diz 'isso é 🧢', quer dizer...",
    options: ["Gosta de chapéu", "É mentira / cap", "Tá na moda", "Vai sair"],
    correct: 1,
    aura: 60,
  },
  {
    meme: "📸🤨",
    question: "A combo 📸🤨 é usada quando...",
    options: ["Tirando selfie", "Pegou alguém no flagra / sus", "Fotografando paisagem", "Comprando câmera"],
    correct: 1,
    aura: 90,
  },
  {
    meme: "☠️ + L + ratio",
    question: "O que significa 'L + ratio'?",
    options: ["Matemática avançada", "Tomou uma derrota épica", "Love + respeito", "Liga dos lendários"],
    correct: 1,
    aura: 150,
  },
];

export default function MemeQuiz({ onComplete, onBack }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [totalAura, setTotalAura] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    const shuffled = [...memeQuestions].sort(() => Math.random() - 0.5).slice(0, 5);
    setQuestions(shuffled);
  }, []);

  if (questions.length === 0) return null;

  const q = questions[currentQ];
  const isCorrect = selected === q?.correct;
  const isFinished = showResult;

  const handleSelect = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === q.correct) {
      setTotalAura((prev) => prev + q.aura);
      setCorrectCount((prev) => prev + 1);
    }

    setTimeout(() => {
      if (currentQ < questions.length - 1) {
        setCurrentQ((prev) => prev + 1);
        setSelected(null);
      } else {
        setShowResult(true);
      }
    }, 1500);
  };

  if (isFinished) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-12 px-4"
      >
        <div className="text-6xl mb-4">
          {totalAura > 200 ? "🔥" : totalAura > 0 ? "✨" : "💀"}
        </div>
        <h2 className="text-3xl font-black mb-2">
          {totalAura > 200 ? "GIGACHAD!" : totalAura > 0 ? "Nada mal!" : "Zero aura..."}
        </h2>
        <p className="text-primary text-2xl font-bold mb-6">+{totalAura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>
            Voltar
          </Button>
          <Button
            onClick={() => onComplete(totalAura, { correctCount })}
            className="bg-primary hover:bg-primary/90"
          >
            Coletar Aura
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm">Voltar</span>
      </button>

      <div className="flex items-center justify-between mb-6">
        <span className="text-sm text-muted-foreground">
          {currentQ + 1} / {questions.length}
        </span>
        <span className="text-sm font-bold text-primary">+{totalAura} aura</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
        >
          <div className="bg-card border border-border rounded-2xl p-6 mb-6">
            <pre className="text-4xl text-center mb-4 font-sans whitespace-pre-wrap leading-tight">
              {q.meme}
            </pre>
            <p className="text-center font-semibold text-lg">{q.question}</p>
            <p className="text-center text-xs text-primary mt-1">
              Vale {q.aura} aura
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {q.options.map((opt, idx) => {
              let variant = "outline";
              let icon = null;

              if (selected !== null) {
                if (idx === q.correct) {
                  variant = "default";
                  icon = <CheckCircle className="w-5 h-5 text-green-400" />;
                } else if (idx === selected && !isCorrect) {
                  icon = <XCircle className="w-5 h-5 text-red-400" />;
                }
              }

              return (
                <motion.button
                  key={idx}
                  whileHover={selected === null ? { scale: 1.02 } : {}}
                  whileTap={selected === null ? { scale: 0.98 } : {}}
                  onClick={() => handleSelect(idx)}
                  disabled={selected !== null}
                  className={`flex items-center justify-between w-full px-5 py-4 rounded-xl border text-left font-medium transition-all ${
                    selected !== null && idx === q.correct
                      ? "border-green-500/50 bg-green-500/10 text-green-300"
                      : selected === idx && !isCorrect
                      ? "border-red-500/50 bg-red-500/10 text-red-300"
                      : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"
                  } ${selected !== null ? "cursor-default" : "cursor-pointer"}`}
                >
                  <span>{opt}</span>
                  {icon}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}