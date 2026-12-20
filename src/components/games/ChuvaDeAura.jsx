import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const GAME_W = 340;
const GAME_H = 480;
const BASKET_W = 70;
const ITEM_SIZE = 32;
const GAME_DURATION = 20;

function randomItem() {
  const r = Math.random();
  if (r < 0.15) return { type: "bomb", emoji: "💣", value: -50 };
  if (r < 0.3) return { type: "toxic", emoji: "☠️", value: -30 };
  return { type: "aura", emoji: "✨", value: Math.random() < 0.2 ? 30 : 10 };
}

export default function ChuvaDeAura({ onBack, onComplete }) {
  const [phase, setPhase] = useState("start");
  const [items, setItems] = useState([]);
  const [basketX, setBasketX] = useState(GAME_W / 2 - BASKET_W / 2);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [flash, setFlash] = useState(null);
  const gameRef = useRef(null);
  const itemsRef = useRef([]);
  const scoreRef = useRef(0);
  const basketRef = useRef(GAME_W / 2 - BASKET_W / 2);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const nextId = useRef(0);
  const spawnRef = useRef(null);

  const spawnItem = () => {
    const item = {
      ...randomItem(),
      id: nextId.current++,
      x: Math.random() * (GAME_W - ITEM_SIZE),
      y: -ITEM_SIZE,
      speed: 2 + Math.random() * 2,
    };
    itemsRef.current = [...itemsRef.current, item];
  };

  const gameLoop = useCallback(() => {
    itemsRef.current = itemsRef.current
      .map((item) => ({ ...item, y: item.y + item.speed }))
      .filter((item) => {
        if (item.y > GAME_H) return false;
        const bx = basketRef.current;
        const by = GAME_H - 50;
        if (item.y + ITEM_SIZE >= by && item.y <= by + 30 && item.x + ITEM_SIZE >= bx && item.x <= bx + BASKET_W) {
          scoreRef.current += item.value;
          setScore(scoreRef.current);
          setFlash(item.type === "aura" ? "good" : "bad");
          setTimeout(() => setFlash(null), 300);
          return false;
        }
        return true;
      });
    setItems([...itemsRef.current]);
    rafRef.current = requestAnimationFrame(gameLoop);
  }, []);

  const startGame = () => {
    itemsRef.current = [];
    scoreRef.current = 0;
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setItems([]);
    setPhase("playing");
    rafRef.current = requestAnimationFrame(gameLoop);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          cancelAnimationFrame(rafRef.current);
          clearInterval(spawnRef.current);
          setPhase("done");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    spawnRef.current = setInterval(spawnItem, 600);
  };

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
    clearInterval(timerRef.current);
    clearInterval(spawnRef.current);
  }, []);

  const handleMove = (e) => {
    if (phase !== "playing") return;
    const rect = gameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = clientX - rect.left - BASKET_W / 2;
    const clamped = Math.max(0, Math.min(GAME_W - BASKET_W, x));
    basketRef.current = clamped;
    setBasketX(clamped);
  };

  const finalAura = Math.max(0, scoreRef.current);

  if (phase === "start") return (
    <div className="text-center px-4 py-6 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 mx-auto"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span></button>
      <div className="text-4xl mb-2">🌧️</div>
      <h2 className="text-2xl font-black mb-1">Chuva de Aura</h2>
      <p className="text-muted-foreground text-sm mb-2">Colete ✨ com o cesto. Evite 💣 e ☠️!</p>
      <p className="text-xs text-muted-foreground mb-6">Mova o mouse/dedo para controlar o cesto.</p>
      <button onClick={startGame} className="px-10 py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg">▶ COMEÇAR</button>
    </div>
  );

  if (phase === "done") return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-4 py-6 max-w-sm mx-auto">
      <div className="text-5xl mb-3">🌧️</div>
      <h2 className="text-2xl font-black mb-1">{finalAura >= 200 ? "Coletor Mestre! 🏆" : finalAura >= 100 ? "Boa coleta! ✨" : "Pode melhorar! 💪"}</h2>
      <p className="text-primary text-2xl font-bold mb-6">+{finalAura} AURA</p>
      <div className="flex gap-3 justify-center">
        <button onClick={onBack} className="px-5 py-2 rounded-xl bg-secondary text-sm font-bold">Voltar</button>
        <button onClick={() => onComplete(finalAura)} className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-bold">Coletar</button>
      </div>
    </motion.div>
  );

  return (
    <div className="flex flex-col items-center px-4">
      <div className="flex justify-between w-full max-w-xs mb-2 font-black text-lg">
        <span className={timeLeft <= 5 ? "text-destructive" : "text-primary"}>{timeLeft}s</span>
        <span className={flash === "bad" ? "text-destructive" : flash === "good" ? "text-green-400" : ""}>✨ {score}</span>
      </div>
      <div
        ref={gameRef}
        onMouseMove={handleMove}
        onTouchMove={handleMove}
        className="relative bg-card border border-border rounded-2xl overflow-hidden select-none"
        style={{ width: GAME_W, height: GAME_H, touchAction: "none" }}
      >
        {items.map((item) => (
          <div key={item.id} className="absolute text-2xl" style={{ left: item.x, top: item.y, width: ITEM_SIZE, height: ITEM_SIZE }}>
            {item.emoji}
          </div>
        ))}
        <div className="absolute bottom-8 rounded-xl bg-primary flex items-center justify-center text-xl" style={{ left: basketX, width: BASKET_W, height: 28 }}>
          🧺
        </div>
      </div>
    </div>
  );
}