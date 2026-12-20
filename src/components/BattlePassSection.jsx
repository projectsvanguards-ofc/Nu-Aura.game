import { useState } from "react";
import BattlePass from "./BattlePass";
import { addAura, getAura } from "../lib/auraStore";
import { checkAndUnlock } from "../lib/achievements";

const BP_STORAGE_KEY = "nuaura_battlepass";

function loadBpData() {
  try { return JSON.parse(localStorage.getItem(BP_STORAGE_KEY)) || {}; }
  catch { return {}; }
}

export default function BattlePassSection({ onAuraChange }) {
  const [bpData, setBpData] = useState(loadBpData);

  const handleClaim = (tier) => {
    addAura(tier.reward);
    const newBp = { ...bpData, claimed: [...(bpData.claimed || []), tier.level] };
    setBpData(newBp);
    localStorage.setItem(BP_STORAGE_KEY, JSON.stringify(newBp));
    const newlyUnlocked = checkAndUnlock({ bpComplete: newBp.claimed?.length >= 10 });
    if (newlyUnlocked.length) {
      newlyUnlocked.forEach((a) => addAura(a.reward));
    }
    onAuraChange?.(getAura());
  };

  return <BattlePass bpData={bpData} onClaim={handleClaim} />;
}