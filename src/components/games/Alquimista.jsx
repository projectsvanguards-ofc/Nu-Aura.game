import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const BASE_ELEMENTS = [
  { id: "fogo", emoji: "🔥", name: "Fogo" },
  { id: "agua", emoji: "💧", name: "Água" },
  { id: "terra", emoji: "🌍", name: "Terra" },
  { id: "ar", emoji: "💨", name: "Ar" },
];

const RECIPES = [
  { a: "fogo", b: "terra", result: { id: "lava", emoji: "🌋", name: "Lava" }, aura: 80 },
  { a: "fogo", b: "agua", result: { id: "vapor", emoji: "♨️", name: "Vapor" }, aura: 80 },
  { a: "fogo", b: "ar", result: { id: "fumo", emoji: "💨", name: "Fumaça" }, aura: 60 },
  { a: "agua", b: "terra", result: { id: "lama", emoji: "🟤", name: "Lama" }, aura: 70 },
  { a: "agua", b: "ar", result: { id: "chuva", emoji: "🌧️", name: "Chuva" }, aura: 70 },
  { a: "terra", b: "ar", result: { id: "poeira", emoji: "🌪️", name: "Poeira" }, aura: 60 },
  { a: "lava", b: "agua", result: { id: "pedra", emoji: "🪨", name: "Pedra" }, aura: 100 },
  { a: "lava", b: "ar", result: { id: "cinzas", emoji: "⬛", name: "Cinzas" }, aura: 90 },
  { a: "vapor", b: "ar", result: { id: "nuvem", emoji: "☁️", name: "Nuvem" }, aura: 90 },
  { a: "chuva", b: "terra", result: { id: "planta", emoji: "🌱", name: "Planta" }, aura: 120 },
  { a: "planta", b: "fogo", result: { id: "arvore", emoji: "🌳", name: "Árvore" }, aura: 150 },
  { a: "pedra", b: "fogo", result: { id: "metal", emoji: "⚙️", name: "Metal" }, aura: 140 },
  { a: "metal", b: "fogo", result: { id: "espada", emoji: "⚔️", name: "Espada" }, aura: 200 },
  { a: "nuvem", b: "fogo", result: { id: "trovao", emoji: "⚡", name: "Trovão" }, aura: 180 },
  { a: "trovao", b: "metal", result: { id: "energia", emoji: "🔋", name: "Energia" }, aura: 250 },
  { a: "arvore", b: "metal", result: { id: "casa", emoji: "🏠", name: "Casa" }, aura: 220 },
  { a: "planta", b: "agua", result: { id: "peixe", emoji: "🐟", name: "Peixe" }, aura: 160 },
  { a: "lama", b: "fogo", result: { id: "tijolo", emoji: "🧱", name: "Tijolo" }, aura: 120 },
  { a: "vapor", b: "terra", result: { id: "cristal", emoji: "💎", name: "Cristal" }, aura: 300 },
  { a: "energia", b: "cristal", result: { id: "aura_gem", emoji: "✨", name: "Gema de Aura" }, aura: 500 },
];

function findRecipe(a, b) {
  return RECIPES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
}

export default function Alquimista({ onBack, onComplete }) {
  const [discovered, setDiscovered] = useState(BASE_ELEMENTS);
  const [selected, setSelected] = useState(null);
  const [totalAura, setTotalAura] = useState(0);
  const [flash, setFlash] = useState(null);

  const handleSelect = (el) => {
    if (!selected) {
      setSelected(el);
      return;
    }
    if (selected.id === el.id) { setSelected(null); return; }
    const recipe = findRecipe(selected.id, el.id);
    setSelected(null);
    if (!recipe) {
      setFlash({ type: "fail", msg: "Sem reação... 💨" });
      setTimeout(() => setFlash(null), 1000);
      return;
    }
    const alreadyHave = discovered.find((d) => d.id === recipe.result.id);
    if (alreadyHave) {
      setFlash({ type: "known", msg: `Já conhece ${recipe.result.name}!` });
      setTimeout(() => setFlash(null), 1000);
      return;
    }
    setDiscovered((prev) => [...prev, recipe.result]);
    setTotalAura((t) => t + recipe.aura);
    setFlash({ type: "success", msg: `${recipe.result.emoji} ${recipe.result.name} descoberto! +${recipe.aura} Aura`, aura: recipe.aura });
    setTimeout(() => setFlash(null), 2000);
  };

  const maxDiscoveries = RECIPES.length;
  const newDiscoveries = discovered.length - BASE_ELEMENTS.length;

  return (
    <div className="px-4 py-4 max-w-sm mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-3 transition-colors">
        <ArrowLeft className="w-4 h-4" /><span className="text-sm">Voltar</span>
      </button>

      <div className="flex justify-between items-center mb-3">
        <h2 className="font-black text-lg">⚗️ O Alquimista</h2>
        <span className="text-xs text-primary font-bold">✨ {totalAura} Aura</span>
      </div>
      <p className="text-xs text-muted-foreground mb-2">Selecione 2 elementos para combiná-los! ({newDiscoveries}/{maxDiscoveries} descobertos)</p>

      {/* Flash */}
      <AnimatePresence>
        {flash && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className={`rounded-xl px-3 py-2 mb-3 text-sm font-bold text-center ${flash.type === "success" ? "bg-green-500/20 text-green-400" : flash.type === "known" ? "bg-yellow-500/20 text-yellow-400" : "bg-secondary text-muted-foreground"}`}>
            {flash.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Elements grid */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        {discovered.map((el) => (
          <motion.button key={el.id} whileTap={{ scale: 0.9 }}
            onClick={() => handleSelect(el)}
            className={`rounded-xl border p-2 flex flex-col items-center gap-1 transition-all ${selected?.id === el.id ? "border-primary bg-primary/20 scale-105" : "border-border bg-card hover:border-primary/40"}`}
          >
            <span className="text-2xl">{el.emoji}</span>
            <span className="text-[10px] font-bold leading-tight text-center">{el.name}</span>
          </motion.button>
        ))}
      </div>

      {selected && (
        <p className="text-center text-sm text-primary font-bold mb-2">
          {selected.emoji} {selected.name} selecionado — clique em outro elemento!
        </p>
      )}

      <button onClick={() => onComplete(totalAura)}
        className="w-full py-3 rounded-2xl bg-primary text-primary-foreground font-black hover:bg-primary/90 transition-colors">
        💰 Coletar {totalAura} Aura
      </button>
    </div>
  );
}