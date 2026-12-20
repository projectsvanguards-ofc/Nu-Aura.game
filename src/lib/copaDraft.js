// Copa Draft — elenco, campeonatos e lógica de simulação

// Ordem das escolhas no draft (11 jogadores)
export const POSITIONS_ORDER = ["ATA", "MEI", "DEF", "MEI", "ATA", "DEF", "MEI", "DEF", "ATA", "DEF", "GOL"];

export const POSITION_LABELS = {
  GOL: { label: "Goleiro", emoji: "🧤" },
  DEF: { label: "Defensor", emoji: "🛡️" },
  MEI: { label: "Meio-campista", emoji: "🎯" },
  ATA: { label: "Atacante", emoji: "⚡" },
};

export const DRAFT_REROLLS = 5;

export const PLAYERS = [
  // Goleiros
  { id: "g1", pos: "GOL", name: "Muralha Silva", flag: "🇧🇷", rating: 91 },
  { id: "g2", pos: "GOL", name: "Emiliano Cruz", flag: "🇦🇷", rating: 88 },
  { id: "g3", pos: "GOL", name: "Hans Berger", flag: "🇩🇪", rating: 86 },
  { id: "g4", pos: "GOL", name: "Ivan Petrović", flag: "🇭🇷", rating: 84 },
  { id: "g5", pos: "GOL", name: "Lucas Mercier", flag: "🇫🇷", rating: 82 },
  { id: "g6", pos: "GOL", name: "Dirk Vermeulen", flag: "🇧🇪", rating: 80 },
  { id: "g7", pos: "GOL", name: "Chuy Ramírez", flag: "🇲🇽", rating: 77 },
  { id: "g8", pos: "GOL", name: "Kenji Hara", flag: "🇯🇵", rating: 75 },

  // Defensores
  { id: "d1", pos: "DEF", name: "Capitão Rocha", flag: "🇧🇷", rating: 90 },
  { id: "d2", pos: "DEF", name: "Rui Fonseca", flag: "🇵🇹", rating: 88 },
  { id: "d3", pos: "DEF", name: "Bram de Vries", flag: "🇳🇱", rating: 87 },
  { id: "d4", pos: "DEF", name: "Klaus Müller", flag: "🇩🇪", rating: 85 },
  { id: "d5", pos: "DEF", name: "Antoine Girard", flag: "🇫🇷", rating: 84 },
  { id: "d6", pos: "DEF", name: "Marco Bellini", flag: "🇮🇹", rating: 83 },
  { id: "d7", pos: "DEF", name: "Nacho Domínguez", flag: "🇦🇷", rating: 82 },
  { id: "d8", pos: "DEF", name: "Ollie Barnes", flag: "🇬🇧", rating: 81 },
  { id: "d9", pos: "DEF", name: "Diego Ferreyra", flag: "🇺🇾", rating: 79 },
  { id: "d10", pos: "DEF", name: "Youssef Benali", flag: "🇲🇦", rating: 78 },
  { id: "d11", pos: "DEF", name: "Min-Jun Park", flag: "🇰🇷", rating: 76 },
  { id: "d12", pos: "DEF", name: "Pancho Hernández", flag: "🇲🇽", rating: 74 },

  // Meias
  { id: "m1", pos: "MEI", name: "Léo Magia", flag: "🇧🇷", rating: 93 },
  { id: "m2", pos: "MEI", name: "Sergio Vidal", flag: "🇪🇸", rating: 90 },
  { id: "m3", pos: "MEI", name: "Luka Radić", flag: "🇭🇷", rating: 89 },
  { id: "m4", pos: "MEI", name: "Tobias Weber", flag: "🇩🇪", rating: 87 },
  { id: "m5", pos: "MEI", name: "Elias Janssen", flag: "🇧🇪", rating: 86 },
  { id: "m6", pos: "MEI", name: "Théo Rousseau", flag: "🇫🇷", rating: 85 },
  { id: "m7", pos: "MEI", name: "Bruno Salgado", flag: "🇵🇹", rating: 84 },
  { id: "m8", pos: "MEI", name: "Tomás Ibarra", flag: "🇦🇷", rating: 83 },
  { id: "m9", pos: "MEI", name: "Sem van Dijk", flag: "🇳🇱", rating: 82 },
  { id: "m10", pos: "MEI", name: "Julián Restrepo", flag: "🇨🇴", rating: 80 },
  { id: "m11", pos: "MEI", name: "Nikola Jović", flag: "🇷🇸", rating: 78 },
  { id: "m12", pos: "MEI", name: "Mikkel Sørensen", flag: "🇩🇰", rating: 76 },

  // Atacantes
  { id: "a1", pos: "ATA", name: "Fantasma Neves", flag: "🇧🇷", rating: 95 },
  { id: "a2", pos: "ATA", name: "Matías Sol", flag: "🇦🇷", rating: 92 },
  { id: "a3", pos: "ATA", name: "Romain Dubois", flag: "🇫🇷", rating: 90 },
  { id: "a4", pos: "ATA", name: "Harry Whitfield", flag: "🇬🇧", rating: 89 },
  { id: "a5", pos: "ATA", name: "Kuba Wójcik", flag: "🇵🇱", rating: 88 },
  { id: "a6", pos: "ATA", name: "Álvaro Sanz", flag: "🇪🇸", rating: 87 },
  { id: "a7", pos: "ATA", name: "Emeka Obi", flag: "🇳🇬", rating: 86 },
  { id: "a8", pos: "ATA", name: "Facu Pintos", flag: "🇺🇾", rating: 85 },
  { id: "a9", pos: "ATA", name: "Rayan Amrani", flag: "🇲🇦", rating: 83 },
  { id: "a10", pos: "ATA", name: "Erik Lindqvist", flag: "🇸🇪", rating: 82 },
  { id: "a11", pos: "ATA", name: "Nico Zapata", flag: "🇨🇴", rating: 81 },
  { id: "a12", pos: "ATA", name: "Sora Tanaka", flag: "🇯🇵", rating: 79 },
];

export const TOURNAMENTS = [
  {
    id: "eliminatorias",
    name: "Eliminatórias",
    emoji: "🌐",
    desc: "Adversários mais fracos. Ideal para testar o time.",
    difficulty: "Fácil",
    stars: 1,
    oppBase: 70,
    rewardMult: 1,
    color: "from-sky-600 to-blue-500",
  },
  {
    id: "copa-america",
    name: "Copa América",
    emoji: "🌎",
    desc: "Times sul-americanos raçudos. Desafio médio.",
    difficulty: "Médio",
    stars: 2,
    oppBase: 78,
    rewardMult: 1.2,
    color: "from-emerald-600 to-teal-500",
  },
  {
    id: "champions",
    name: "Champions da Aura",
    emoji: "⭐",
    desc: "Os clubes mais fortes. Exige um time de elite.",
    difficulty: "Difícil",
    stars: 4,
    oppBase: 84,
    rewardMult: 1.35,
    color: "from-indigo-600 to-violet-500",
  },
  {
    id: "copa-mundo",
    name: "Copa do Mundo",
    emoji: "🏆",
    desc: "A elite mundial. Difícil, mas a maior recompensa.",
    difficulty: "Muito Difícil",
    stars: 5,
    oppBase: 86,
    rewardMult: 1.5,
    color: "from-yellow-500 via-green-500 to-blue-500",
  },
];

const GROUP_LABELS = ["Fase de Grupos • Jogo 1", "Fase de Grupos • Jogo 2", "Fase de Grupos • Jogo 3"];
const KNOCKOUT_LABELS = ["Quartas de Final", "Semifinal", "Final"];

const OPPONENT_NAMES = [
  "Leões FC", "Águias do Norte", "Tubarões Azuis", "Titãs do Sul", "Panteras Negras",
  "Dragões Vermelhos", "Lobos Cinzentos", "Falcões Dourados", "Touros de Ferro", "Fênix Real",
  "Cobras Verdes", "Jaguares FC", "Condores", "Gigantes do Leste", "Corsários", "Ciclones",
];

const OPPONENT_FLAGS = ["🇧🇷", "🇦🇷", "🇫🇷", "🇩🇪", "🇪🇸", "🇮🇹", "🇵🇹", "🇳🇱", "🇬🇧", "🇺🇾", "🇧🇪", "🇭🇷"];

const rnd = (min, max) => Math.random() * (max - min) + min;
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 3 opções aleatórias para a posição atual
export function makeCandidates(pos, excludeIds = []) {
  const pool = PLAYERS.filter((p) => p.pos === pos && !excludeIds.includes(p.id));
  return shuffle(pool).slice(0, 3);
}

export function getTeamRating(players) {
  if (!players.length) return 0;
  return Math.round(players.reduce((sum, p) => sum + p.rating, 0) / players.length);
}

// Química: jogadores do mesmo país se entendem melhor
export function getChemistry(players) {
  const counts = {};
  players.forEach((p) => { counts[p.flag] = (counts[p.flag] || 0) + 1; });
  const entries = Object.entries(counts);
  if (!entries.length) return { count: 0, flag: null, bonus: 0 };
  const [flag, count] = entries.sort((a, b) => b[1] - a[1])[0];
  return { count, flag, bonus: Math.max(0, count - 2) * 2 };
}

function makeOpponent(tournament, roundIndex, name, flag) {
  const rating = clamp(Math.round(tournament.oppBase + roundIndex * 2 + rnd(-6, 6)), 60, 97);
  return { name, flag, rating };
}

function playMatch(teamRating, oppRating, knockout) {
  const diff = teamRating + rnd(-9, 9) - (oppRating + rnd(-9, 9));
  const gf = clamp(Math.round(1.2 + diff / 7 + rnd(-0.6, 0.6)), 0, 6);
  const ga = clamp(Math.round(1.2 - diff / 7 + rnd(-0.6, 0.6)), 0, 6);
  const pensWin = knockout && gf === ga ? Math.random() < clamp(0.5 + diff / 80, 0.15, 0.85) : null;
  return { gf, ga, pensWin };
}

export function simulateTournament(players, tournament) {
  const chemistry = getChemistry(players);
  const rating = getTeamRating(players) + chemistry.bonus;
  const names = shuffle(OPPONENT_NAMES);
  const flags = shuffle(OPPONENT_FLAGS);

  const matches = [];
  let points = 0;
  let wins = 0;
  let draws = 0;
  let goalsFor = 0;
  let goalsAgainst = 0;

  // Fase de grupos
  GROUP_LABELS.forEach((stage, i) => {
    const opp = makeOpponent(tournament, 0, names[i], flags[i]);
    const r = playMatch(rating, opp.rating, false);
    if (r.gf > r.ga) { wins++; points += 3; } else if (r.gf === r.ga) { draws++; points += 1; }
    goalsFor += r.gf;
    goalsAgainst += r.ga;
    matches.push({ stage, opp: opp.name, oppFlag: opp.flag, oppRating: opp.rating, ...r, knockout: false });
  });

  const advanced = points >= 4;
  let champion = false;

  if (advanced) {
    for (let i = 0; i < KNOCKOUT_LABELS.length; i++) {
      const opp = makeOpponent(tournament, i + 1, names[3 + i], flags[3 + i]);
      const r = playMatch(rating, opp.rating, true);
      const won = r.gf > r.ga || (r.pensWin === true);
      if (won) wins++;
      goalsFor += r.gf;
      goalsAgainst += r.ga;
      matches.push({ stage: KNOCKOUT_LABELS[i], opp: opp.name, oppFlag: opp.flag, oppRating: opp.rating, ...r, knockout: true });
      if (!won) break;
      if (i === KNOCKOUT_LABELS.length - 1) champion = true;
    }
  }

  return { matches, points, wins, draws, goalsFor, goalsAgainst, advanced, champion, rating, chemistry };
}

export function calculateAura(result, tournament) {
  let aura = result.matches.length * 25 + result.wins * 80 + result.draws * 25 + result.goalsFor * 8;
  if (result.champion) aura += 800;
  else if (result.advanced) aura += 250;
  return Math.round(aura * tournament.rewardMult);
}

export function ratingColor(rating) {
  if (rating >= 90) return "text-yellow-400";
  if (rating >= 84) return "text-green-400";
  if (rating >= 78) return "text-sky-400";
  return "text-muted-foreground";
}