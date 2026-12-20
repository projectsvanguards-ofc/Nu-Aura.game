import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

function generateQuestion() {
  const ops = ["+", "-", "×"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a, b, answer;
  if (op === "+") { a = Math.floor(Math.random() * 50) + 1; b = Math.floor(Math.random() * 50) + 1; answer = a + b; }
  else if (op === "-") { a = Math.floor(Math.random() * 50) + 10; b = Math.floor(Math.random() * a); answer = a - b; }
  else { a = Math.floor(Math.random() * 12) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; }
  const wrongs = new Set();
  while (wrongs.size < 3) { wrongs.add(answer + Math.floor(Math.random() * 10) - 5); }
  wrongs.delete(answer);
  const options = [...wrongs].slice(0, 3);
  options.push(answer);
  return { question: `${a} ${op} ${b}`, answer, options: options.sort(() => Math.random() - 0.5) };
}

export default function DuelMathRush({ onComplete }) {
  const [phase, setPhase] = useState("ready");
  const [q, setQ] = useState(generateQuestion);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [flash, setFlash] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (phase === "playing") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) { clearInterval(intervalRef.current); setPhase("done"); return 0; }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(intervalRef.current);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === "done") setTimeout(() => onComplete(score), 800);
  }, [phase]);

  const answer = (opt) => {
    if (opt === q.answer) {
      setScore((s) => s + 1);
      setFlash("correct");
    } else {
      setFlash("wrong");
    }
    setTimeout(() => { setFlash(null); setQ(generateQuestion()); }, 300);
  };

  if (phase === "ready") {
    return (
      <div className="text-center px-4">
        <p className="text-muted-foreground text-sm mb-6">Responda o máximo de contas corretas em 20 segundos!</p>
        <button onClick={() => setPhase("playing")}
          className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">
          ▶ COMEÇAR
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <div className="text-center px-4 py-8">
        <div className="text-5xl mb-3">🧠</div>
        <p className="text-2xl font-black">{score} acertos!</p>
        <p className="text-muted-foreground text-sm mt-1">Aguardando próximo jogador…</p>
      </div>
    );
  }

  return (
    <div className="max-w-xs mx-auto px-4">
      <div className="flex justify-between mb-4 font-black text-lg">
        <span className="text-primary">{timeLeft}s</span>
        <span>{score} acertos</span>
      </div>
      <motion.div animate={flash === "correct" ? { backgroundColor: "hsl(142 76% 36% / 0.3)" } : flash === "wrong" ? { backgroundColor: "hsl(0 84% 60% / 0.3)" } : {}}
        className="bg-card border border-border rounded-2xl p-8 text-center mb-4">
        <p className="text-4xl font-black">{q.question} = ?</p>
      </motion.div>
      <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt) => (
          <button key={opt} onClick={() => answer(opt)}
            className="py-4 rounded-xl bg-secondary text-foreground font-bold text-xl hover:bg-primary hover:text-primary-foreground transition-all">
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}