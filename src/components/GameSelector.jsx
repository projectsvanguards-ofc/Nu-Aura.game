import { motion } from "framer-motion";
import { Brain, MousePointer, Dice3, Zap, Swords, Trophy } from "lucide-react";

const games = [
  {
    id: "meme-quiz",
    title: "Meme Quiz",
    description: "Adivinhe o meme e ganhe aura",
    icon: Brain,
    reward: "+50 ~ +200 aura",
    color: "from-purple-600 to-violet-500",
  },
  {
    id: "click-speed",
    title: "Speed Click",
    description: "Clique o mais rápido possível",
    icon: MousePointer,
    reward: "+10 ~ +500 aura",
    color: "from-violet-600 to-fuchsia-500",
  },
  {
    id: "emoji-slots",
    title: "Emoji Slots",
    description: "Gire e torça para dar match",
    icon: Dice3,
    reward: "+0 ~ +1000 aura",
    color: "from-fuchsia-600 to-pink-500",
  },
  {
    id: "puzzle",
    title: "Quebra-Cabeça",
    description: "Ordene as peças deslizando",
    icon: Brain,
    reward: "+80 ~ +400 aura",
    color: "from-blue-600 to-cyan-500",
  },
  {
    id: "word-search",
    title: "Caça Palavras",
    description: "Encontre as palavras escondidas",
    icon: MousePointer,
    reward: "+75 ~ +300 aura",
    color: "from-emerald-600 to-teal-500",
  },
  {
    id: "reaction",
    title: "Tempo de Reação",
    description: "Clique quando ficar verde!",
    icon: Zap,
    reward: "+30 ~ +600 aura",
    color: "from-green-600 to-lime-500",
  },
  {
    id: "math-rush",
    title: "Matemática Relâmpago",
    description: "Resolva as contas rápido!",
    icon: Brain,
    reward: "+0 ~ +400 aura",
    color: "from-orange-600 to-amber-500",
  },
  {
    id: "memory-match",
    title: "Memória de Emojis",
    description: "Encontre os pares escondidos",
    icon: Brain,
    reward: "+100 ~ +500 aura",
    color: "from-rose-600 to-pink-500",
  },
  {
    id: "simon-says",
    title: "Sequência Sigma",
    description: "Repita a sequência de emojis!",
    icon: Brain,
    reward: "+80 ~ +800 aura",
    color: "from-cyan-600 to-blue-500",
  },
  {
    id: "typing-rush",
    title: "Digitação Relâmpago",
    description: "Digite as palavras em 30s!",
    icon: Zap,
    reward: "+20 ~ +700 aura",
    color: "from-lime-600 to-green-500",
  },
  {
    id: "reflexo-perfeito",
    title: "Reflexo Perfeito",
    description: "Clique na zona verde no momento certo!",
    icon: Zap,
    reward: "+10 ~ +700 aura",
    color: "from-sky-600 to-blue-500",
  },
  {
    id: "roleta-risco",
    title: "Roleta do Risco",
    description: "Abra baús e arrisque tudo!",
    icon: Dice3,
    reward: "+0 ~ +150 aura",
    color: "from-amber-600 to-yellow-500",
  },
  {
    id: "aura-oculta",
    title: "Aura Oculta",
    description: "Encontre o emoji diferente em 5s!",
    icon: Brain,
    reward: "+30 ~ +700 aura",
    color: "from-violet-600 to-purple-500",
  },
  {
    id: "chuva-aura",
    title: "Chuva de Aura",
    description: "Colete ✨ com o cesto!",
    icon: Zap,
    reward: "+0 ~ +300 aura",
    color: "from-indigo-600 to-blue-500",
  },
  {
    id: "verdadeiro-falso",
    title: "Verdadeiro ou Falso",
    description: "Responda em 2 segundos! Combo x Aura!",
    icon: Brain,
    reward: "+30 ~ +700 aura",
    color: "from-teal-600 to-cyan-500",
  },
  {
    id: "flappy-sigma",
    title: "Flappy Sigma",
    description: "Desvie dos obstáculos e sobreviva!",
    icon: Zap,
    reward: "+20 ~ +800 aura",
    color: "from-red-600 to-rose-500",
  },
  {
    id: "quebra-cofre",
    title: "Quebra-Cofre",
    description: "Adivinhe a senha de 4 dígitos!",
    icon: Brain,
    reward: "+20 ~ +800 aura",
    color: "from-zinc-600 to-slate-500",
  },
  {
    id: "alquimista",
    title: "O Alquimista",
    description: "Combine elementos e descubra segredos!",
    icon: Brain,
    reward: "+60 ~ +500 aura",
    color: "from-yellow-600 to-amber-500",
  },
  {
    id: "meme-adventure",
    title: "Aventura de Memes",
    description: "Derrote chefões com suas cartas!",
    icon: Swords,
    reward: "+150 ~ +2000 aura",
    color: "from-red-600 via-orange-500 to-yellow-500",
  },
  {
    id: "copa-penaltis",
    title: "Pênaltis da Copa",
    description: "Marque gols e ganhe aura!",
    icon: Zap,
    reward: "+120 ~ +1000 aura",
    color: "from-yellow-500 via-green-500 to-yellow-500",
  },
  {
    id: "copa-draft",
    title: "Draft da Copa",
    description: "Monte seu time e dispute o campeonato!",
    icon: Trophy,
    reward: "+150 ~ +1500 aura",
    color: "from-emerald-600 via-yellow-500 to-blue-500",
  },
];

export default function GameSelector({ onSelectGame }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-3 gap-4 px-4 max-w-4xl mx-auto"
    >
      {games.map((game, i) => (
        <motion.button
          key={game.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ scale: 1.03, y: -4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onSelectGame(game.id)}
          className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 text-left transition-all hover:border-primary/50"
        >
          <div
            className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${game.color} opacity-10 rounded-bl-full`}
          />
          <game.icon className="w-8 h-8 text-primary mb-3" />
          <h3 className="font-bold text-lg mb-1">{game.title}</h3>
          <p className="text-muted-foreground text-sm mb-3">{game.description}</p>
          <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">
            {game.reward}
          </span>
        </motion.button>
      ))}
    </motion.div>
  );
}