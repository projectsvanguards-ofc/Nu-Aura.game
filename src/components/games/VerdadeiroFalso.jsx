import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const FACTS = [
  { text: "A Lua é maior que a Terra", answer: false },
  { text: "O coração humano bate cerca de 100 mil vezes por dia", answer: true },
  { text: "O Brasil é o maior país da América do Sul", answer: true },
  { text: "O ouro é o metal mais pesado do mundo", answer: false },
  { text: "Água pura conduz eletricidade", answer: false },
  { text: "A velocidade da luz é de 300 mil km/s", answer: true },
  { text: "O estômago produz um novo revestimento a cada 3 dias", answer: true },
  { text: "Morcegos são cegos", answer: false },
  { text: "O Sol é uma estrela de tamanho médio", answer: true },
  { text: "A Torre Eiffel fica em Londres", answer: false },
  { text: "Golfinhos dormem com um olho aberto", answer: true },
  { text: "O DNA humano e de banana é 50% igual", answer: true },
  { text: "O Monte Everest é o ponto mais distante do centro da Terra", answer: false },
  { text: "Polvos têm 3 corações", answer: true },
  { text: "O ser humano tem 206 ossos", answer: true },
  { text: "A China é o país mais populoso do mundo atualmente", answer: false },
  { text: "Raios podem atingir a mesma árvore duas vezes", answer: true },
  { text: "O mel não estraga nunca", answer: true },
  { text: "O fogo tem sombra", answer: false },
  { text: "Tubarões são mamíferos", answer: false },
];

function shuffle(arr) { return [...arr].sort(() => Math.random() - 0.5); }

export default function VerdadeiroFalso({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [timeLeft, setTimeLeft] = useState(2);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const intervalRef = useRef(null);
  const MAX_Q = 10;

  const start = () => {
    setQuestions(shuffle(FACTS).slice(0, MAX_Q));
    setCurrent(0);
    setStreak(0);
    setScore(0);
    setFeedback(null);
    setPhase("playing");
    setTimeLeft(2);
  };

  useEffect(() => {
    if (phase !== "playing") return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(intervalRef.current);
          handleAnswer(null);
          return 2;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase, current]);

  const handleAnswer = (ans) => {
    clearInterval(intervalRef.current);
    const q = questions[current];
    const correct = ans === q?.answer;
    const newStreak = correct ? streak + 1 : 0;
    const points = correct ? 50 * Math.max(1, newStreak) : 0;
    setStreak(newStreak);
    setScore((s) => s + points);
    setFeedback({ correct, points, streak: newStreak });
    setPhase("feedback");
    setTimeout(() => {
      if (current + 1 >= MAX_Q) {
        setPhase("done");
      } else {
        setCurrent((c) => c + 1);
        setTimeLeft(2);
        setFeedback(null);
        setPhase("playing");
      }
    }, 600);
  };

  const calcAura = () => {
    if (score >= 600) return 700;
    if (score >= 400) return 450;
    if (score >= 200) return 250;
    if (score >= 100) return 100;
    return 30;
  };

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">⚡</div>
      <h2 className="text-2xl font-black mb-1">Verdadeiro ou Falso</h2>
      <p className="text-muted-foreground text-sm mb-2">Responda em 2 segundos! Combo multiplica a Aura!</p>
      <button onClick={start} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">⚡</div>
      <h2 className="text-2xl font-black mb-1">{score >= 500 ? "Gênio do Trivia! 🧠" : score >= 200 ? "Bom conhecimento! 💡" : "Continue tentando! 📚"}</h2>
      <p className="text-muted-foreground mb-1">Pontuação: {score}</p>
      <p className="text-primary text-2xl font-bold mb-6">+{calcAura()} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  const q = questions[current];
  return (
    <div className="px-4 py-4 max-w-sm mx-auto text-center">
      <div className="flex justify-between font-black mb-4">
        <span className={timeLeft <= 1 ? "text-destructive animate-pulse" : "text-primary"}>{timeLeft}s</span>
        <span>{current + 1}/{MAX_Q}</span>
        <span>{streak > 1 ? `🔥 x${streak}` : `✨ ${score}`}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          className={`rounded-2xl border p-6 mb-6 min-h-[120px] flex items-center justify-center transition-colors ${
            feedback?.correct === true ? "border-green-500 bg-green-500/10" : feedback?.correct === false ? "border-destructive bg-destructive/10" : "border-border bg-card"
          }`}>
          <p className="text-xl font-bold leading-snug">{q?.text}</p>
        </motion.div>
      </AnimatePresence>

      {feedback && (
        <p className={`text-sm font-black mb-2 ${feedback.correct ? "text-green-400" : "text-destructive"}`}>
          {feedback.correct ? `✅ CERTO! +${feedback.points}` : "❌ ERRADO!"}
          {feedback.streak > 1 && feedback.correct && ` 🔥 Combo x${feedback.streak}`}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => handleAnswer(true)}
          className="py-5 rounded-2xl bg-green-600 text-white font-black text-xl hover:bg-green-500 transition-colors active:scale-95">
          ✅ VERDADEIRO
        </button>
        <button onClick={() => handleAnswer(false)}
          className="py-5 rounded-2xl bg-red-600 text-white font-black text-xl hover:bg-red-500 transition-colors active:scale-95">
          ❌ FALSO
        </button>
      </div>
    </div>
  );
}