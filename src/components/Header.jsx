import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-black text-xl tracking-tight">
          Nu<span className="text-primary">Aura</span>
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Link
          to="/duel" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary bg-secondary px-3 py-1.5 rounded-full transition-colors">⚔️Duelo
        </Link>
        <Link
          to="/ranking" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary bg-secondary px-3 py-1.5 rounded-full transition-colors">🏆Ranking
        </Link>
        <Link
          to="/perfil" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary bg-secondary px-3 py-1.5 rounded-full transition-colors">👨Perfil




        </Link>
        <Link
          to="/shop" className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary bg-secondary px-3 py-1.5 rounded-full transition-colors">🛍️Loja




        </Link>
        


        
      </div>
    </header>);

}