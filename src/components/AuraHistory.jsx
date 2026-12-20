import { motion } from "framer-motion";

export default function AuraHistory({ history }) {
  if (history.length === 0) return null;

  return (
    <div className="max-w-md mx-auto px-4 pb-8">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
        Histórico
      </h3>
      <div className="space-y-2">
        {history.slice(0, 10).map((entry, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center justify-between bg-card border border-border rounded-xl px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">{entry.emoji}</span>
              <div>
                <p className="font-medium text-sm">{entry.game}</p>
                <p className="text-xs text-muted-foreground">{entry.time}</p>
              </div>
            </div>
            <span className="font-bold text-primary text-sm">+{entry.aura}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}