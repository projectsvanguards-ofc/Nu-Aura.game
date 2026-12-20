import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import UpgradeShop from "../components/UpgradeShop";

export default function Melhorias() {
  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-3 px-6 py-4 border-b border-border/50">
        <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <span className="font-black text-xl">⚡ Melhorias</span>
      </header>
      <UpgradeShop />
    </div>
  );
}