import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Flame, X } from "lucide-react";

import { getDailyBonusMultiplier } from "../lib/upgrades";

const STREAK_KEY = "nuaura_streak";
const LAST_CLAIM_KEY = "nuaura_last_claim";

const REWARDS = [50, 100, 150, 200, 300, 400, 500];

function getStreak() {
  try { return JSON.parse(localStorage.getItem(STREAK_KEY)) || { count: 0 }; }
  catch { return { count: 0 }; }
}

function getLastClaim() {
  return localStorage.getItem(LAST_CLAIM_KEY) || null;
}

function isToday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

function isYesterday(dateStr) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  return d.toDateString() === yesterday.toDateString();
}

export function canClaimDaily() {
  return !isToday(getLastClaim());
}

export function claimDaily() {
  const last = getLastClaim();
  const streak = getStreak();
  let newCount = isYesterday(last) ? streak.count + 1 : 1;
  if (newCount > 7) newCount = 7;
  localStorage.setItem(STREAK_KEY, JSON.stringify({ count: newCount }));
  localStorage.setItem(LAST_CLAIM_KEY, new Date().toISOString());
  const aura = Math.round(REWARDS[newCount - 1] * getDailyBonusMultiplier());
  return { aura, day: newCount };
}

export function getDailyInfo() {
  const streak = getStreak();
  const canClaim = canClaimDaily();
  const baseReward = REWARDS[Math.min(streak.count, REWARDS.length - 1)];
  const reward = Math.round(baseReward * getDailyBonusMultiplier());
  return { streak: streak.count, canClaim, reward };
}

export default function DailyBonus({ onClaim }) {
  const [info, setInfo] = useState(getDailyInfo);
  const [showModal, setShowModal] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [claimedAura, setClaimedAura] = useState(0);

  const handleClaim = () => {
    if (!info.canClaim) return;
    const result = claimDaily();
    setClaimedAura(result.aura);
    setClaimed(true);
    setInfo(getDailyInfo());
    onClaim(result.aura);
  };

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        onClick={() => setShowModal(true)}
        whileTap={{ scale: 0.95 }}
        className={`relative flex items-center gap-2 px-4 py-3 rounded-2xl border font-bold text-sm transition-all w-full
          ${info.canClaim
            ? "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/50 text-yellow-400 hover:border-yellow-400"
            : "bg-card border-border text-muted-foreground"
          }`}
      >
        <Gift className="w-5 h-5 shrink-0" />
        <div className="flex-1 text-left">
          <div className="font-black">{info.canClaim ? "🎁 Bônus Diário Disponível!" : "✅ Bônus Coletado Hoje"}</div>
          <div className="text-xs opacity-70">Sequência: {info.streak} dia{info.streak !== 1 ? "s" : ""} 🔥</div>
        </div>
        {info.canClaim && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-xs bg-yellow-500 text-black font-black px-2 py-0.5 rounded-full"
          >
            +{info.reward}
          </motion.div>
        )}
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-3xl p-6 w-full max-w-sm relative"
            >
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-6">
                <div className="text-4xl mb-2">🎁</div>
                <h2 className="text-xl font-black mb-1">Bônus Diário</h2>
                <p className="text-sm text-muted-foreground">Volte todo dia para aumentar sua sequência!</p>
              </div>

              {/* Days strip */}
              <div className="grid grid-cols-7 gap-1 mb-6">
                {REWARDS.map((r, i) => {
                  const dayNum = i + 1;
                  const isPast = info.streak > dayNum;
                  const isCurrent = info.streak === dayNum || (info.streak === 0 && dayNum === 1);
                  const isFuture = info.streak < dayNum && !(info.streak === 0 && dayNum === 1);
                  return (
                    <div key={i} className={`rounded-xl p-2 text-center border transition-all ${
                      isPast ? "bg-green-500/20 border-green-500/40" :
                      isCurrent ? "bg-primary/20 border-primary scale-110" :
                      "bg-secondary border-border opacity-50"
                    }`}>
                      <div className="text-xs font-black mb-0.5"><Flame className={`w-3 h-3 mx-auto ${isPast || isCurrent ? "text-orange-400" : "text-muted-foreground"}`} /></div>
                      <div className="text-[10px] font-bold text-muted-foreground">D{dayNum}</div>
                      <div className="text-[9px] text-yellow-400 font-black">{r}</div>
                    </div>
                  );
                })}
              </div>

              {claimed ? (
                <div className="text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                    <div className="text-5xl mb-2">🎉</div>
                    <p className="font-black text-xl text-yellow-400">+{claimedAura} Aura!</p>
                    <p className="text-sm text-muted-foreground mt-1">Volte amanhã para mais!</p>
                  </motion.div>
                </div>
              ) : (
                <button
                  onClick={handleClaim}
                  disabled={!info.canClaim}
                  className={`w-full py-4 rounded-2xl font-black text-lg transition-all ${
                    info.canClaim
                      ? "bg-gradient-to-r from-yellow-500 to-amber-400 text-black hover:opacity-90"
                      : "bg-secondary text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {info.canClaim ? `🎁 Coletar +${info.reward} Aura` : "✅ Já coletado hoje"}
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}