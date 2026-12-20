// Dynamic events — weekly recurring events + seasonal/holiday events
const REFLEX_GAMES = ["reaction", "reflexo-perfeito", "flappy-sigma", "click-speed", "reflexo-perfeito"];

// Weekly recurring events (by day of week)
export const EVENTS = {
  friday: {
    id: "sexta_caos",
    name: "Sexta do Caos",
    emoji: "🔥",
    description: "Dobre a Aura em todos os jogos de reflexo!",
    color: "from-red-600 to-orange-500",
    glow: "shadow-red-500/30",
    dayLabel: "Sexta-feira",
    auraMultiplier: 2,
    auraGames: REFLEX_GAMES,
  },
  saturday: {
    id: "sabado_desconto",
    name: "Sábado de Desconto",
    emoji: "🛒",
    description: "Todos os itens da loja com 20% OFF!",
    color: "from-purple-600 to-violet-500",
    glow: "shadow-purple-500/30",
    dayLabel: "Sábado",
    shopDiscount: 0.2,
  },
  sunday: {
    id: "domingo_caca",
    name: "Domingo de Caça",
    emoji: "🔍",
    description: "Bônus de 50% de Aura no Aura Oculta!",
    color: "from-emerald-600 to-teal-500",
    glow: "shadow-emerald-500/30",
    dayLabel: "Domingo",
    auraMultiplier: 1.5,
    auraGames: ["aura-oculta"],
  },
};

// Seasonal / holiday events keyed by MM-DD (override weekly events)
export const HOLIDAYS = {
  "01-01": {
    id: "ano_novo",
    name: "Ano Novo da Aura",
    emoji: "🎆",
    description: "Novo ano, triplo de Aura em TODOS os jogos!",
    color: "from-yellow-500 via-amber-500 to-orange-500",
    glow: "shadow-amber-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 3,
  },
  "02-14": {
    id: "valentine",
    name: "Dia do Amor",
    emoji: "💘",
    description: "Romance no ar — 50% OFF em bordas e avatares!",
    color: "from-pink-600 to-rose-500",
    glow: "shadow-rose-500/30",
    dayLabel: "Feriado",
    shopDiscount: 0.5,
  },
  "05-01": {
    id: "trabalho",
    name: "Dia do Trabalho",
    emoji: "🛠️",
    description: "Trabalhou, jogou — dupla de Aura em tudo!",
    color: "from-orange-600 to-amber-500",
    glow: "shadow-orange-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 2,
  },
  "06-12": {
    id: "namorados",
    name: "Dia dos Namorados",
    emoji: "💌",
    description: "Amor e memes — 30% OFF na loja toda!",
    color: "from-rose-600 to-pink-500",
    glow: "shadow-pink-500/30",
    dayLabel: "Feriado",
    shopDiscount: 0.3,
  },
  "09-07": {
    id: "independencia",
    name: "Independência do Brasil",
    emoji: "🇧🇷",
    description: "Verde-amarelo no coração — 2.5x Aura em tudo!",
    color: "from-green-600 to-yellow-500",
    glow: "shadow-green-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 2.5,
  },
  "10-12": {
    id: "criancas",
    name: "Dia das Crianças",
    emoji: "🧸",
    description: "Criançada no coração — bônus de 80% em todos os jogos!",
    color: "from-sky-500 to-indigo-500",
    glow: "shadow-sky-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 1.8,
  },
  "11-20": {
    id: "consciencia_negra",
    name: "Consciência Negra",
    emoji: "✊",
    description: "Resistência e cultura — 2x Aura em tudo!",
    color: "from-zinc-700 to-amber-700",
    glow: "shadow-amber-700/30",
    dayLabel: "Feriado",
    auraMultiplier: 2,
  },
  "12-25": {
    id: "natal",
    name: "Natal da Aura",
    emoji: "🎄",
    description: "Presente pra você — TRIPLO de Aura em todos os jogos!",
    color: "from-red-600 to-green-600",
    glow: "shadow-red-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 3,
    shopDiscount: 0.25,
  },
  "12-31": {
    id: "vespera_ano_novo",
    name: "Véspera de Ano Novo",
    emoji: "🎇",
    description: "Último dia do ano valendo 2.5x Aura!",
    color: "from-violet-600 to-fuchsia-500",
    glow: "shadow-violet-500/30",
    dayLabel: "Feriado",
    auraMultiplier: 2.5,
  },
};

function todayKey() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${mm}-${dd}`;
}

// Holidays take precedence over weekly events
export function getCurrentEvent() {
  const holiday = HOLIDAYS[todayKey()];
  if (holiday) return holiday;
  const day = new Date().getDay();
  if (day === 5) return EVENTS.friday;
  if (day === 6) return EVENTS.saturday;
  if (day === 0) return EVENTS.sunday;
  return null;
}

export function getEventAuraMultiplier(gameId) {
  const event = getCurrentEvent();
  if (!event) return 1;
  // Scope to specific games when defined; otherwise applies to all games
  if (event.auraGames && !event.auraGames.includes(gameId)) return 1;
  return event.auraMultiplier || 1;
}

export function getShopDiscount() {
  const event = getCurrentEvent();
  return event?.shopDiscount || 0;
}