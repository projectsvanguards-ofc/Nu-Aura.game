import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Search } from "lucide-react";

const WORD_PUZZLES = [
  {
    words: ["MEME", "AURA", "SIGMA", "VIBE"],
    grid: [
      ["M","E","M","E","X","Z","Q","W"],
      ["A","U","R","A","S","I","G","M"],
      ["X","B","C","D","A","J","K","L"],
      ["S","I","G","M","A","N","P","Q"],
      ["V","I","B","E","R","T","U","W"],
      ["Z","X","C","V","B","N","M","K"],
      ["Q","W","E","R","T","Y","U","I"],
      ["A","S","D","F","G","H","J","K"],
    ],
    positions: {
      MEME: [[0,0],[0,1],[0,2],[0,3]],
      AURA: [[1,0],[1,1],[1,2],[1,3]],
      SIGMA: [[3,0],[3,1],[3,2],[3,3],[3,4]],
      VIBE: [[4,0],[4,1],[4,2],[4,3]],
    },
  },
  {
    words: ["CHAD", "VIBE", "DANK", "FLEX"],
    grid: [
      ["C","H","A","D","X","Z","Q","W"],
      ["V","I","B","E","S","I","G","M"],
      ["X","B","C","D","A","J","K","L"],
      ["D","A","N","K","A","N","P","Q"],
      ["F","L","E","X","R","T","U","W"],
      ["Z","X","C","V","B","N","M","K"],
      ["Q","W","E","R","T","Y","U","I"],
      ["A","S","D","F","G","H","J","K"],
    ],
    positions: {
      CHAD: [[0,0],[0,1],[0,2],[0,3]],
      VIBE: [[1,0],[1,1],[1,2],[1,3]],
      DANK: [[3,0],[3,1],[3,2],[3,3]],
      FLEX: [[4,0],[4,1],[4,2],[4,3]],
    },
  },
  {
    words: ["REKT","YOLO","GRIND","DRIP"],
    grid: [
      ["R","E","K","T","X","Z","Q","W"],
      ["Y","O","L","O","S","I","G","M"],
      ["G","R","I","N","D","J","K","L"],
      ["D","R","I","P","A","N","P","Q"],
      ["Z","X","C","V","B","N","M","K"],
      ["Q","W","E","R","T","Y","U","I"],
      ["A","S","D","F","G","H","J","K"],
      ["L","M","N","O","P","Q","R","S"],
    ],
    positions: {
      REKT: [[0,0],[0,1],[0,2],[0,3]],
      YOLO: [[1,0],[1,1],[1,2],[1,3]],
      GRIND: [[2,0],[2,1],[2,2],[2,3],[2,4]],
      DRIP: [[3,0],[3,1],[3,2],[3,3]],
    },
  },
];

export default function WordSearch({ onComplete, onBack }) {
  const [puzzleIdx] = useState(() => Math.floor(Math.random() * WORD_PUZZLES.length));
  const puzzle = WORD_PUZZLES[puzzleIdx];

  const [found, setFound] = useState([]);
  const [selecting, setSelecting] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [done, setDone] = useState(false);

  const isFound = (r, c) => found.some((w) => puzzle.positions[w]?.some(([pr, pc]) => pr === r && pc === c));
  const isSelecting = (r, c) => selecting.some(([sr, sc]) => sr === r && sc === c);

  const handleCellClick = useCallback((r, c) => {
    if (done) return;
    const already = selecting.find(([sr, sc]) => sr === r && sc === c);
    if (already) {
      setSelecting([]);
      return;
    }
    const next = [...selecting, [r, c]];
    setSelecting(next);

    // Check if selection matches any word
    for (const word of puzzle.words) {
      if (found.includes(word)) continue;
      const pos = puzzle.positions[word];
      if (pos.length !== next.length) continue;
      const matches = pos.every(([pr, pc], i) => next[i]?.[0] === pr && next[i]?.[1] === pc);
      if (matches) {
        const newFound = [...found, word];
        setFound(newFound);
        setSelecting([]);
        if (newFound.length === puzzle.words.length) setDone(true);
        return;
      }
    }

    // If too long, maybe wrong
    if (next.length >= 6) {
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 500);
      setSelecting([]);
    }
  }, [selecting, found, done, puzzle]);

  const aura = done ? found.length * 75 : 0;

  if (done) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12 px-4">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-3xl font-black mb-1">Parabéns!</h2>
        <p className="text-muted-foreground mb-2">Encontrou todas as {puzzle.words.length} palavras!</p>
        <p className="text-primary text-2xl font-bold mb-6">+{aura} AURA</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" onClick={onBack}>Voltar</Button>
          <Button onClick={() => onComplete(aura)} className="bg-primary hover:bg-primary/90">Coletar Aura</Button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-sm mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>

      <div className="text-center mb-4">
        <Search className="w-7 h-7 text-primary mx-auto mb-1" />
        <h2 className="text-2xl font-black">Caça Palavras</h2>
        <p className="text-xs text-muted-foreground mt-1">Clique nas letras em sequência para formar as palavras</p>
      </div>

      {/* Words to find */}
      <div className="flex flex-wrap gap-2 justify-center mb-4">
        {puzzle.words.map((w) => (
          <span key={w} className={`text-xs font-bold px-3 py-1 rounded-full border transition-all ${
            found.includes(w)
              ? "bg-primary/20 text-primary border-primary/40 line-through opacity-60"
              : "bg-card border-border text-foreground"
          }`}>{w}</span>
        ))}
      </div>

      {/* Grid */}
      <div className={`grid gap-1 mx-auto transition-all ${wrongFlash ? "opacity-50" : ""}`} style={{ gridTemplateColumns: `repeat(${puzzle.grid[0].length}, 1fr)` }}>
        {puzzle.grid.map((row, r) =>
          row.map((cell, c) => {
            const foundCell = isFound(r, c);
            const selectCell = isSelecting(r, c);
            return (
              <motion.button
                key={`${r}-${c}`}
                whileTap={{ scale: 0.85 }}
                onClick={() => handleCellClick(r, c)}
                className={`aspect-square flex items-center justify-center rounded-md text-xs font-black transition-all select-none ${
                  foundCell
                    ? "bg-primary text-primary-foreground"
                    : selectCell
                    ? "bg-primary/40 text-primary border border-primary"
                    : "bg-card border border-border text-foreground hover:border-primary/40"
                }`}
              >
                {cell}
              </motion.button>
            );
          })
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground mt-4">
        {found.length}/{puzzle.words.length} palavras encontradas
      </p>
    </div>
  );
}