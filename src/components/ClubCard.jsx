import { Link } from "react-router-dom";
import { Users } from "lucide-react";

export default function ClubCard() {
  return (
    <div className="max-w-md mx-auto px-4 pb-2">
      <Link
        to="/clubes"
        className="flex items-center gap-3 w-full p-4 rounded-2xl border border-primary/40 bg-gradient-to-r from-primary/10 to-accent/5 hover:border-primary/60 transition-all"
      >
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
          <Users className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-sm font-black text-primary">Clubes</p>
          <p className="text-xs text-muted-foreground">Crie ou entre num clube e converse</p>
        </div>
        <span className="text-xs font-bold text-primary">→</span>
      </Link>
    </div>
  );
}