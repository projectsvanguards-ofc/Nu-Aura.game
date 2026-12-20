import { getAura, spendAura } from "./auraStore";

const KEY = "nuaura_upgrades";

export const UPGRADES = [
  {
    id: "aura_boost",
    name: "Impulso de Aura",
    emoji: "✨",
    desc: "+10% de aura por minigame",
    rarity: "épico",
    multipliesAura: true,
    maxLevel: 10,
    baseCost: 500,
    costMultiplier: 1.5,
    formatEffect: (lvl) => `+${lvl * 10}%`,
    effect: (lvl) => 1 + lvl * 0.10,
  },
  {
    id: "lucky_aura",
    name: "Aura da Sorte",
    emoji: "🍀",
    desc: "+5 aura base por minigame",
    rarity: "comum",
    multipliesAura: false,
    maxLevel: 20,
    baseCost: 200,
    costMultiplier: 1.25,
    formatEffect: (lvl) => `+${lvl * 5}`,
    effect: (lvl) => lvl * 5,
  },
  {
    id: "combo_master",
    name: "Mestre do Combo",
    emoji: "🔥",
    desc: "+0.05x ao multiplicador de combo",
    rarity: "raro",
    multipliesAura: true,
    maxLevel: 10,
    baseCost: 1000,
    costMultiplier: 1.6,
    formatEffect: (lvl) => `+${(lvl * 0.05).toFixed(2)}x`,
    effect: (lvl) => lvl * 0.05,
  },
  {
    id: "xp_boost",
    name: "Impulso de XP",
    emoji: "⭐",
    desc: "+8% de XP por minigame",
    rarity: "incomum",
    multipliesAura: false,
    maxLevel: 10,
    baseCost: 800,
    costMultiplier: 1.5,
    formatEffect: (lvl) => `+${lvl * 8}%`,
    effect: (lvl) => 1 + lvl * 0.08,
  },
  {
    id: "crit_chance",
    name: "Golpe Crítico",
    emoji: "⚡",
    desc: "Chance de dobrar a aura ganha",
    rarity: "lendário",
    multipliesAura: true,
    maxLevel: 10,
    baseCost: 1500,
    costMultiplier: 1.7,
    formatEffect: (lvl) => `${lvl * 5}%`,
    effect: (lvl) => lvl * 0.05,
  },
  {
    id: "daily_boost",
    name: "Bônus Diário Turbinado",
    emoji: "🎁",
    desc: "+15% no bônus diário",
    rarity: "raro",
    multipliesAura: true,
    maxLevel: 5,
    baseCost: 1000,
    costMultiplier: 2.0,
    formatEffect: (lvl) => `+${lvl * 15}%`,
    effect: (lvl) => 1 + lvl * 0.15,
  },
];

export function getUpgradeLevels() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
  catch { return {}; }
}

export function getUpgradeLevel(id) {
  return getUpgradeLevels()[id] || 0;
}

export function getUpgradeCost(upgrade, currentLevel) {
  return Math.round(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLevel));
}

export function getUpgradeEffect(id) {
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (!upgrade) return 0;
  const level = getUpgradeLevel(id);
  return upgrade.effect(level);
}

export function buyUpgrade(id) {
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (!upgrade) return { success: false, error: "Upgrade não encontrado" };
  const levels = getUpgradeLevels();
  const currentLevel = levels[id] || 0;
  if (currentLevel >= upgrade.maxLevel) return { success: false, error: "Nível máximo" };
  const cost = getUpgradeCost(upgrade, currentLevel);
  if (getAura() < cost) return { success: false, error: "Aura insuficiente" };
  spendAura(cost);
  levels[id] = currentLevel + 1;
  localStorage.setItem(KEY, JSON.stringify(levels));
  return { success: true, newLevel: currentLevel + 1, cost };
}

// Roll crit — returns 2 if crit, 1 otherwise
export function rollCrit() {
  const critChance = getUpgradeEffect("crit_chance");
  return Math.random() < critChance ? 2 : 1;
}

export function getAuraMultiplier() {
  return getUpgradeEffect("aura_boost");
}

export function getFlatAuraBonus() {
  return getUpgradeEffect("lucky_aura");
}

export function getXpMultiplier() {
  return getUpgradeEffect("xp_boost");
}

export function getComboBonus() {
  return getUpgradeEffect("combo_master");
}

export function getDailyBonusMultiplier() {
  return getUpgradeEffect("daily_boost");
}

// Total power level = sum of all upgrade levels
export function getPowerLevel() {
  const levels = getUpgradeLevels();
  return Object.values(levels).reduce((sum, l) => sum + l, 0);
}