import { SHOP_ITEMS, BORDER_ITEMS, COPA_ITEMS } from "../lib/shopItems";
import { DAILY_ITEMS } from "./DailyItem";
import { ALL_LIMITED } from "./LimitedItems";

const ALL_ITEMS = [...SHOP_ITEMS, ...BORDER_ITEMS, ...COPA_ITEMS, ...DAILY_ITEMS, ...ALL_LIMITED];

export default function EquippedDisplay({ equipped, combo = 0, level = 1 }) {
  const avatar = ALL_ITEMS.find((i) => i.id === equipped?.avatar);
  const title = ALL_ITEMS.find((i) => i.id === equipped?.title);
  const theme = ALL_ITEMS.find((i) => i.id === equipped?.theme);
  const border = ALL_ITEMS.find((i) => i.id === equipped?.border);

  // Dynamic avatar states
  const onFire = combo >= 3;
  const isMythic = level >= 8;
  const isMaster = level >= 5 && !isMythic;

  if (!avatar && !title && !theme) return null;

  const auraRing = onFire ? "ring-2 ring-red-500/60 animate-pulse-glow" : isMythic ? "ring-2 ring-yellow-400/50 animate-pulse-glow" : isMaster ? "ring-2 ring-violet-500/40" : "";

  return (
    <div className="flex flex-col items-center gap-1 pt-6 pb-2">
      {avatar && (
        <div className="relative">
          <div className={`text-5xl animate-float rounded-full p-2 ${border ? border.style : ""} ${auraRing} transition-all`}>{avatar.emoji}</div>
          {onFire && (
            <span className="absolute -top-1 -right-1 text-sm animate-float">🔥</span>
          )}
          {isMythic && !onFire && (
            <span className="absolute -top-1 -right-1 text-sm">👑</span>
          )}
        </div>
      )}
      {title && (
        <span className="text-xs font-bold text-primary bg-primary/10 px-3 py-1 rounded-full mt-1">
          {title.emoji} {title.name}
        </span>
      )}
      {theme && (
        <span className={`text-xs font-semibold bg-gradient-to-r ${theme.color} bg-clip-text text-transparent mt-0.5`}>
          {theme.name}
        </span>
      )}
    </div>
  );
}