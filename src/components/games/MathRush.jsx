import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calculator } from "lucide-react";

const generateQuestion = () => {
  const ops = ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  if (op === "+") { a = Math.floor(Math.random() * 50) + 1; b = Math.floor(Math.random() * 50) + 1; answer = a + b; }
  else if (op === "-") { a = Math.floor(Math.random() * 50) + 10; b = Math.floor(Math.random() * a) + 1; answer = a - b; }
  else { a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; }

  const wrong = new Set();
  while (wrong.size < 3) {
    const offset = Math.floor(Math.random() * 20) - 10;
    if (offset !== 0) wrong.add(answer + offset);
  }
  const options = [...wrong, answer].sort(() => Math.random() - 0.5);
  return { question: `${a} ${op} ${b}`, answer, options };
};

export default function MathRush({ onComplete, onBack }) {
  const TOTAL = 8;
  const TIME_PER_Q = 8;
  const [questions] = useState(() => Array.from({ length: TOTAL }, generateQuestion));
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_PER_Q);
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState(false);
  const [streak, setStreak] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (done || selected !== null) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { nextQuestion(false); return TIME_PER_Q; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [current, done, selected]);

  const nextQuestion = (correct) => {
    clearInterval(intervalRef.current);
    if (current + 1 >= TOTAL) { setDone(true); return; }
    setTimeout(() => {
      setCurrent((c) => c + 1);
      setSelected(null);
      setTimeLeft(TIME_PER_Q);
    }, 800);
  };

  const handleAnswer = (opt) => {
    if (selected !== null) return;
    clearInterval(intervalRef.current);
    setSelected(opt);
    const isCorrect = opt === questions[current].answer;
    if (isCorrect) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      const bonus = newStreak >= 3 ? 30 : 0;
      setScore((s) => s + 10 + bonus);
    } else {
      setStreak(0);
    }
    nextQuestion(isCorrect);
  };

  const aura = score * 5;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-5xl mb-4">{score >= 70 ? "🧠" : score >= 40 ? "✨" : "💀"}</div>
        <h2 className="text-3xl font-black mb-1">{score >= 70 ? "Gênio!" : score >= 40 ? "Boa!" : "Precisa estudar..."}</h2>
        <p className="text-muted-foreground mb-2">Pontuação: {score} pts</p>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  const q = questions[current];
  return (
    <div className="max-w-sm mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-primary" />
          <span className="font-bold text-sm">Matemática Relâmpago</span>
        </div>
        <span className="text-xs text-muted-foreground">{current + 1}/{TOTAL}</span>
      </div>

      {/* Timer bar */}
      <div className="h-2 bg-secondary rounded-full mb-6 overflow-hidden">
        <motion.div
          className={`h-full rounded-full transition-colors ${timeLeft <= 3 ? "bg-red-500" : "bg-primary"}`}
          animate={{ width: `${(timeLeft / TIME_PER_Q) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={current} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <div className="bg-card border border-border rounded-2xl p-8 mb-6 text-center">
            <p className="text-5xl font-black">{q.question} = ?</p>
            {streak >= 3 && <p className="text-xs text-yellow-400 mt-2">🔥 Streak x{streak}! +30 bônus</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt) => (
              <motion.button
                key={opt}
                whileTap={selected === null ? { scale: 0.95 } : {}}
                onClick={() => handleAnswer(opt)}
                disabled={selected !== null}
                className={`py-5 rounded-xl text-2xl font-black border transition-all ${
                  selected !== null && opt === q.answer
                    ? "bg-green-500/20 border-green-500 text-green-300"
                    : selected === opt && opt !== q.answer
                    ? "bg-red-500/20 border-red-500 text-red-300"
                    : "bg-card border-border hover:border-primary/50 hover:bg-primary/5"
                }`}
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-xs text-primary mt-4">{score} pts • {timeLeft}s</p>
    </div>
  );
}