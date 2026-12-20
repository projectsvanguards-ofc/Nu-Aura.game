import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X } from "lucide-react";

const MESSAGES = [
  { id: 1, text: "Tô te destruindo 💀", emoji: "💀" },
  { id: 2, text: "Nem tento mais 😂", emoji: "😂" },
  { id: 3, text: "Parabéns, você ganhou dessa vez 👏", emoji: "👏" },
  { id: 4, text: "Isso foi sorte, não skill 🎲", emoji: "🎲" },
  { id: 5, text: "Prepare-se pro revanche ⚔️", emoji: "⚔️" },
  { id: 6, text: "FÁCIL DEMAIS 😤", emoji: "😤" },
  { id: 7, text: "Sou o sigma aqui 🗿", emoji: "🗿" },
  { id: 8, text: "Que sorte a sua... 😒", emoji: "😒" },
  { id: 9, text: "GG! Boa jogada! 🤝", emoji: "🤝" },
  { id: 10, text: "Minha avó joga melhor 👵", emoji: "👵" },
  { id: 11, text: "Isso foi lento demais 🐢", emoji: "🐢" },
  { id: 12, text: "Senti o tremor na Force 🌀", emoji: "🌀" },
];

export default function QuickChat({ playerLabel = "J1", color = "blue" }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const sendMessage = (msg) => {
    setToast({ ...msg, from: playerLabel });
    setOpen(false);
    setTimeout(() => setToast(null), 3000);
  };

  const colorClass = color === "blue"
    ? "bg-blue-500 text-white border-blue-400"
    : "bg-rose-500 text-white border-rose-400";

  const btnClass = color === "blue"
    ? "bg-blue-500/20 border-blue-500/40 hover:bg-blue-500/30 text-blue-300"
    : "bg-rose-500/20 border-rose-500/40 hover:bg-rose-500/30 text-rose-300";

  return (
    <>
      {/* Floating toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 30, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <div className={`border rounded-2xl px-5 py-3 shadow-2xl ${colorClass} flex items-center gap-2`}>
              <span className="text-xl">{toast.emoji}</span>
              <div>
                <p className="text-[10px] font-black opacity-80 uppercase">{toast.from} diz:</p>
                <p className="text-sm font-bold">{toast.text}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Button + panel */}
      <div className="relative">
        <button
          onClick={() => setOpen(v => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${btnClass}`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Chat
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 8 }}
              className={`absolute ${color === "blue" ? "left-0" : "right-0"} top-10 z-40 bg-card border border-border rounded-2xl shadow-2xl p-3 w-64`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-black text-muted-foreground uppercase tracking-wider">Provocações Rápidas</p>
                <button onClick={() => setOpen(false)}><X className="w-3.5 h-3.5 text-muted-foreground" /></button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto">
                {MESSAGES.map((msg) => (
                  <button
                    key={msg.id}
                    onClick={() => sendMessage(msg)}
                    className="flex items-center gap-2 text-left px-3 py-2 rounded-xl bg-secondary hover:bg-primary/10 hover:text-primary transition-all text-xs font-medium"
                  >
                    <span>{msg.emoji}</span>
                    <span>{msg.text}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}