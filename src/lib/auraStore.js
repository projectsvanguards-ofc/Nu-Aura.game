let PREFIX = "";
export const initStore = (userId) => { PREFIX = userId ? `${userId}_` : ""; };

const AURA_KEY = () => `${PREFIX}nuaura_balance`;
const OWNED_KEY = () => `${PREFIX}nuaura_owned`;
const EQUIPPED_KEY = () => `${PREFIX}nuaura_equipped`;

export const getAura = () => parseInt(localStorage.getItem(AURA_KEY()) || "0", 10);
export const setAura = (val) => localStorage.setItem(AURA_KEY(), String(val));
export const addAura = (amount) => setAura(getAura() + amount);
export const spendAura = (amount) => {
  const current = getAura();
  if (current < amount) return false;
  setAura(current - amount);
  return true;
};

export const getOwned = () => JSON.parse(localStorage.getItem(OWNED_KEY()) || "[]");
export const addOwned = (id) => {
  const owned = getOwned();
  if (!owned.includes(id)) localStorage.setItem(OWNED_KEY(), JSON.stringify([...owned, id]));
};

const MILESTONE_KEY = () => `${PREFIX}nuaura_milestones`;
const AURA_MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];

export const checkAuraMilestone = () => {
  const current = getAura();
  const reached = JSON.parse(localStorage.getItem(MILESTONE_KEY()) || "[]");
  const newlyReached = AURA_MILESTONES.find((m) => current >= m && !reached.includes(m));
  if (newlyReached !== undefined) {
    localStorage.setItem(MILESTONE_KEY(), JSON.stringify([...reached, newlyReached]));
    return newlyReached;
  }
  return null;
};

export const getEquipped = () => JSON.parse(localStorage.getItem(EQUIPPED_KEY()) || "{}");
export const equip = (slot, id) => {
  const eq = getEquipped();
  localStorage.setItem(EQUIPPED_KEY(), JSON.stringify({ ...eq, [slot]: id }));
};
export const unequip = (slot) => {
  const eq = getEquipped();
  delete eq[slot];
  localStorage.setItem(EQUIPPED_KEY(), JSON.stringify(eq));
};