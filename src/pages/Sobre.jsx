import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles, Gamepad2, Trophy, Users, Zap } from "lucide-react";

const CHAPTERS = [
  {
    emoji: "🌱",
    title: "A Origem",
    text: "Tudo começou com uma ideia simples: e se a energia que você gasta rindo com memes pudesse virar algo valioso? Nascia o NuAura — um jogo onde memes não são só entretenimento, são moeda.",
  },
  {
    emoji: "✨",
    title: "O que é Aura?",
    text: "Aura é a essência do jogo. Você a ganha jogando minigames, completando conquistas e vencendo duelos. É sua pontuação, sua moeda e seu status — tudo em uma só coisa brilhante.",
  },
  {
    emoji: "🃏",
    title: "Memes como Tesouros",
    text: "Ao subir de nível, você desbloqueia cartas de memes — do clássico Doge ao lendário Deus da Aura. Colecione, troque com amigos e monte o deck mais poderoso do pântano.",
  },
  {
    emoji: "🎮",
    title: "Jogue, Farme, Repita",
    text: "20+ minigames de reflexo, memória, sorte e raciocínio. Combos multiplicam seus ganhos, eventos semanais e feriados dobram a Aura, e o bônus diário recompensa quem volta todo dia.",
  },
  {
    emoji: "🏆",
    title: "Suba ao Topo",
    text: "Cada partida vira XP, cada XP sobe seu nível, do Novato ao Deus da Aura. O ranking global e o Hall da Fama guardam as lendas para sempre.",
  },
];

const PILLARS = [
  { icon: Gamepad2, label: "20+ Minigames", color: "text-violet-400" },
  { icon: Sparkles, label: "Aura infinita", color: "text-yellow-400" },
  { icon: Trophy, label: "Ranking global", color: "text-amber-400" },
  { icon: Users, label: "Social & trocas", color: "text-sky-400" },
  { icon: Zap, label: "Combos & eventos", color: "text-pink-400" },
];

export default function Sobre() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black">Sobre o NuAura</h1>
            <p className="text-xs text-muted-foreground">A história por trás da Aura</p>
          </div>
        </div>

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/15 via-accent/10 to-transparent p-8 text-center mb-8"
        >
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-7xl mb-3"
          >
            ✨
          </motion.div>
          <h2 className="text-3xl font-black bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            NuAura
          </h2>
          <p className="text-sm text-muted-foreground mt-2">
            Transforme memes em Aura. Aura em lenda.
          </p>
        </motion.div>

        {/* Chapters */}
        <div className="space-y-4 mb-8">
          {CHAPTERS.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card border border-border rounded-2xl p-5"
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{c.emoji}</span>
                <h3 className="font-black text-lg">{c.title}</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{c.text}</p>
            </motion.div>
          ))}
        </div>

        {/* Pillars */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-black text-lg mb-4 text-center">O que você encontra aqui</h3>
          <div className="grid grid-cols-2 gap-3">
            {PILLARS.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2 bg-secondary rounded-xl px-3 py-3"
              >
                <p.icon className={`w-5 h-5 ${p.color}`} />
                <span className="text-sm font-bold">{p.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground/60 mt-8 pb-4">
          Feito com ✨ e memes. NuAura — onde o irreverente vira status.
        </p>
      </div>
    </div>
  );
}