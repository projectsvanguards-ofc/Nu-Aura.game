// Meme Cards collection system
export const MEME_CARDS = [
  { id: "distracted_bf",   emoji: "👀", name: "Namorado Distraído",    rarity: "comum",    level: 1,  desc: "Clássico do desvio de atenção" },
  { id: "doge",            emoji: "🐕", name: "Doge",                  rarity: "comum",    level: 1,  desc: "Much wow. Very meme." },
  { id: "wojak",           emoji: "😔", name: "Wojak Triste",          rarity: "comum",    level: 1,  desc: "O rosto da tristeza da internet" },
  { id: "chad",            emoji: "😎", name: "Chad Supremo",          rarity: "comum",    level: 2,  desc: "Sim. Sem discussão." },
  { id: "pepe",            emoji: "🐸", name: "Pepe Feliz",            rarity: "incomum",  level: 2,  desc: "Sinto-me bem, amigo" },
  { id: "trollface",       emoji: "😏", name: "Troll Face",            rarity: "incomum",  level: 2,  desc: "Problem?" },
  { id: "stonks",          emoji: "📈", name: "Stonks Man",            rarity: "incomum",  level: 3,  desc: "Economia não é pra todos" },
  { id: "this_is_fine",    emoji: "🔥", name: "Tudo Bem Aqui",         rarity: "incomum",  level: 3,  desc: "O cachorro no incêndio" },
  { id: "nyan_cat",        emoji: "🌈", name: "Nyan Cat",              rarity: "raro",     level: 4,  desc: "Pop tart no espaço eterno" },
  { id: "shrek",           emoji: "🧅", name: "Shrek Senhor dos Memes",rarity: "raro",     level: 4,  desc: "Isso é o meu pântano" },
  { id: "grumpy_cat",      emoji: "😾", name: "Grumpy Cat",            rarity: "raro",     level: 5,  desc: "Não. Apenas não." },
  { id: "harold",          emoji: "😬", name: "Harold Escondendo a Dor",rarity: "raro",    level: 5,  desc: "Sorria por fora, chore por dentro" },
  { id: "we_need_to_talk", emoji: "🌚", name: "Noite das Noites",      rarity: "épico",    level: 6,  desc: "O meme noturno supremo" },
  { id: "math_lady",       emoji: "🤔", name: "Senhora da Matemática", rarity: "épico",    level: 6,  desc: "Números voando na cabeça" },
  { id: "galaxy_brain",    emoji: "🧠", name: "Galaxy Brain",          rarity: "épico",    level: 7,  desc: "A mente além da compreensão" },
  { id: "sigma_chad",      emoji: "🗿", name: "Sigma Chad",            rarity: "lendário", level: 8,  desc: "Não precisa de aprovação" },
  { id: "god_aura",        emoji: "✨", name: "Deus da Aura",          rarity: "lendário", level: 10, desc: "O topo da hierarquia dos memes" },
  // Copa do Mundo — evento temático
  { id: "copa_bola",        emoji: "⚽", name: "Bola Mística",          rarity: "comum",    level: 2,  desc: "A redonda que rola o jogo", copa: true },
  { id: "copa_torcida",     emoji: "🤩", name: "Torcedor Fanático",     rarity: "comum",    level: 3,  desc: "Grita gol até ficar rouco", copa: true },
  { id: "copa_juiz",        emoji: "🟥", name: "Juiz da Controvérsia",  rarity: "incomum",  level: 4,  desc: "Todo mundo xinga ele", copa: true },
  { id: "copa_cartao",      emoji: "🟨", name: "Cartão Amarelo",        rarity: "incomum",  level: 5,  desc: "Cuidado, outra e é expulso", copa: true },
  { id: "copa_golaço",      emoji: "🥅", name: "Golaço da Volta",       rarity: "raro",     level: 6,  desc: "Aquela jogada de entregar o L", copa: true },
  { id: "copa_dancinha",    emoji: "💃", name: "Dancinha do Gol",       rarity: "raro",     level: 7,  desc: "Comemorou e virou meme", copa: true },
  { id: "copa_var",         emoji: "📺", name: "VAR do Caos",           rarity: "épico",    level: 8,  desc: "Anulou o gol sem explicação", copa: true },
  { id: "copa_bicicleta",   emoji: "🤸", name: "Bicicleta Lendária",    rarity: "épico",    level: 9,  desc: "Gol de bicicleta no último minuto", copa: true },
  { id: "copa_taca",        emoji: "🏆", name: "Taça Eterna",           rarity: "lendário", level: 10, desc: "O troféu supremo da aura", copa: true },
];

export const RARITY_CONFIG = {
  comum:    { color: "text-slate-300",   bg: "border-slate-500/40",   glow: "",                         label: "Comum" },
  incomum:  { color: "text-green-400",   bg: "border-green-500/40",   glow: "shadow-green-500/20",      label: "Incomum" },
  raro:     { color: "text-blue-400",    bg: "border-blue-500/40",    glow: "shadow-blue-500/20",       label: "Raro" },
  épico:    { color: "text-purple-400",  bg: "border-purple-500/40",  glow: "shadow-purple-500/30",     label: "Épico" },
  lendário: { color: "text-yellow-400",  bg: "border-yellow-500/50",  glow: "shadow-yellow-500/30",     label: "Lendário" },
};

const CARDS_KEY = "nuaura_meme_cards";

export function getOwnedCards() {
  try { return JSON.parse(localStorage.getItem(CARDS_KEY)) || []; }
  catch { return []; }
}

export function getCardCounts() {
  try { return JSON.parse(localStorage.getItem(CARDS_KEY + "_counts")) || {}; }
  catch { return {}; }
}

export function addCard(cardId) {
  const owned = getOwnedCards();
  const counts = getCardCounts();
  counts[cardId] = (counts[cardId] || 0) + 1;
  localStorage.setItem(CARDS_KEY + "_counts", JSON.stringify(counts));
  if (!owned.includes(cardId)) {
    owned.push(cardId);
    localStorage.setItem(CARDS_KEY, JSON.stringify(owned));
    return true; // newly added
  }
  return false; // already owned (duplicate)
}

export function getDuplicateCards() {
  const counts = getCardCounts();
  return Object.entries(counts)
    .filter(([, count]) => count > 1)
    .map(([id, count]) => ({ id, count, extras: count - 1 }));
}

// Returns cards unlocked at a given level
export function getCardsForLevel(level) {
  return MEME_CARDS.filter((c) => c.level === level);
}

// Called when player levels up — returns newly earned cards
export function unlockCardsOnLevelUp(newLevel) {
  const cards = getCardsForLevel(newLevel);
  const newCards = [];
  cards.forEach((c) => {
    const isNew = addCard(c.id);
    if (isNew) newCards.push(c);
  });
  return newCards;
}