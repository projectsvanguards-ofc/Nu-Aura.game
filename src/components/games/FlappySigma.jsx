import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const W = 340;
const H = 480;
const BIRD_X = 60;
const BIRD_SIZE = 36;
const PIPE_W = 50;
const GAP = 140;
const GRAVITY = 0.45;
const JUMP = -7;
const PIPE_SPEED = 2.5;

export default function FlappySigma({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [birdY, setBirdY] = useState(H / 2);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const stateRef = useRef({ birdY: H / 2, vel: 0, pipes: [], score: 0, alive: true });
  const rafRef = useRef(null);
  const gameRef = useRef(null);

  const jump = useCallback(() => {
    if (stateRef.current.alive) stateRef.current.vel = JUMP;
  }, []);

  const startGame = () => {
    stateRef.current = { birdY: H / 2, vel: 0, pipes: [{ x: W + 50, top: 80 + Math.random() * (H - GAP - 140) }], score: 0, alive: true };
    setBirdY(H / 2);
    setPipes([]);
    setScore(0);
    setPhase("playing");
  };

  useEffect(() => {
    if (phase !== "playing") return;
    let frame = 0;
    const loop = () => {
      const s = stateRef.current;
      s.vel += GRAVITY;
      s.birdY += s.vel;

      // pipes
      s.pipes = s.pipes.map((p) => ({ ...p, x: p.x - PIPE_SPEED }));
      // spawn
      if (s.pipes.length === 0 || s.pipes[s.pipes.length - 1].x < W - 180) {
        s.pipes.push({ x: W + 10, top: 80 + Math.random() * (H - GAP - 140) });
      }
      // remove off-screen
      s.pipes = s.pipes.filter((p) => p.x > -PIPE_W);

      // score
      s.pipes.forEach((p) => {
        if (!p.passed && p.x + PIPE_W < BIRD_X) { p.passed = true; s.score += 1; setScore(s.score); }
      });

      // collision
      const birdTop = s.birdY - BIRD_SIZE / 2;
      const birdBot = s.birdY + BIRD_SIZE / 2;
      if (birdTop < 0 || birdBot > H) { s.alive = false; setPhase("done"); return; }
      for (const p of s.pipes) {
        if (BIRD_X + BIRD_SIZE / 2 > p.x && BIRD_X - BIRD_SIZE / 2 < p.x + PIPE_W) {
          if (birdTop < p.top || birdBot > p.top + GAP) { s.alive = false; setPhase("done"); return; }
        }
      }

      setBirdY(s.birdY);
      setPipes([...s.pipes]);
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase]);

  const calcAura = () => {
    const s = stateRef.current.score;
    if (s >= 15) return 800;
    if (s >= 10) return 500;
    if (s >= 5) return 250;
    if (s >= 2) return 100;
    return 20;
  };

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">🗿</div>
      <h2 className="text-2xl font-black mb-1">Flappy Sigma</h2>
      <p className="text-muted-foreground text-sm mb-6">Clique/toque para pular e desviar dos obstáculos!</p>
      <button onClick={startGame} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">💀</div>
      <h2 className="text-2xl font-black mb-1">{stateRef.current.score >= 10 ? "Sigma Voador! 🏆" : stateRef.current.score >= 3 ? "Não foi dessa vez!" : "Que Tragédia 🗿"}</h2>
      <p className="text-muted-foreground mb-1">{stateRef.current.score} obstáculos</p>
      <p className="text-primary text-2xl font-bold mb-6">+{calcAura()} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(calcAura())} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  return (
    <div className="flex flex-col items-center px-4">
      <div className="font-black text-lg mb-2 text-primary">{score} obstáculos</div>
      <div
        ref={gameRef}
        onClick={jump}
        onTouchStart={(e) => { e.preventDefault(); jump(); }}
        className="relative bg-gradient-to-b from-sky-900 to-sky-800 border border-border rounded-2xl overflow-hidden cursor-pointer select-none"
        style={{ width: W, height: H, touchAction: "none" }}
      >
        {/* Bird */}
        <div className="absolute text-3xl" style={{ left: BIRD_X - BIRD_SIZE / 2, top: birdY - BIRD_SIZE / 2, width: BIRD_SIZE, height: BIRD_SIZE, lineHeight: `${BIRD_SIZE}px` }}>
          🗿
        </div>
        {/* Pipes */}
        {pipes.map((p, i) => (
          <div key={i}>
            <div className="absolute bg-emerald-600 border-2 border-emerald-500 rounded-b-lg" style={{ left: p.x, top: 0, width: PIPE_W, height: p.top }} />
            <div className="absolute bg-emerald-600 border-2 border-emerald-500 rounded-t-lg" style={{ left: p.x, top: p.top + GAP, width: PIPE_W, height: H - p.top - GAP }} />
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground mt-2">Clique ou toque para pular</p>
    </div>
  );
}