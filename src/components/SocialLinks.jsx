import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Instagram, Youtube, Twitter, Facebook, Globe, Pencil, Check, X, Plus } from "lucide-react";

const SOCIAL_KEY = "nuaura_social_links";

const SOCIAL_PLATFORMS = [
  { id: "instagram", label: "Instagram", icon: Instagram, color: "text-pink-400", placeholder: "@seuuser" },
  { id: "twitter", label: "Twitter / X", icon: Twitter, color: "text-sky-400", placeholder: "@seuuser" },
  { id: "youtube", label: "YouTube", icon: Youtube, color: "text-red-400", placeholder: "canal/seucanal" },
  { id: "facebook", label: "Facebook", icon: Facebook, color: "text-blue-400", placeholder: "seuuser" },
  { id: "website", label: "Site / Blog", icon: Globe, color: "text-green-400", placeholder: "https://..." },
];

export function getSocialLinks() {
  try { return JSON.parse(localStorage.getItem(SOCIAL_KEY)) || {}; }
  catch { return {}; }
}

function saveSocialLinks(links) {
  localStorage.setItem(SOCIAL_KEY, JSON.stringify(links));
}

function buildUrl(platform, value) {
  if (!value) return "";
  const v = value.trim();
  if (platform === "website") return v.startsWith("http") ? v : `https://${v}`;
  if (platform === "instagram") return `https://instagram.com/${v.replace("@", "")}`;
  if (platform === "twitter") return `https://x.com/${v.replace("@", "")}`;
  if (platform === "youtube") return v.startsWith("http") ? v : `https://youtube.com/${v}`;
  if (platform === "facebook") return `https://facebook.com/${v.replace("@", "")}`;
  return v;
}

export default function SocialLinks({ displayName }) {
  const [links, setLinks] = useState(getSocialLinks);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(links);

  const handleSave = () => {
    // Remove empty values
    const cleaned = {};
    Object.entries(draft).forEach(([k, v]) => { if (v?.trim()) cleaned[k] = v.trim(); });
    saveSocialLinks(cleaned);
    setLinks(cleaned);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(links);
    setEditing(false);
  };

  const activePlatforms = SOCIAL_PLATFORMS.filter((p) => links[p.id]);
  const hasAny = activePlatforms.length > 0;

  return (
    <div className="bg-card border border-border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔗</span>
          <h3 className="font-bold">Redes Sociais</h3>
        </div>
        {!editing && (
          <button onClick={() => { setDraft(links); setEditing(true); }}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
            {hasAny ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        )}
      </div>

      {!editing ? (
        hasAny ? (
          <div className="flex flex-wrap gap-2">
            {activePlatforms.map((p) => {
              const Icon = p.icon;
              return (
                <a key={p.id} href={buildUrl(p.id, links[p.id])} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-secondary border border-border rounded-full px-3 py-2 text-sm hover:border-primary/50 transition-all">
                  <Icon className={`w-4 h-4 ${p.color}`} />
                  <span className="font-medium">{p.label}</span>
                </a>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-3">
            Nenhuma rede social adicionada. Clique em + para adicionar!
          </p>
        )
      ) : (
        <div className="space-y-3">
          {SOCIAL_PLATFORMS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.id} className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${p.color} shrink-0`} />
                <input
                  value={draft[p.id] || ""}
                  onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })}
                  placeholder={p.placeholder}
                  className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
            );
          })}
          <div className="flex gap-2 pt-1">
            <button onClick={handleSave}
              className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1">
              <Check className="w-4 h-4" /> Salvar
            </button>
            <button onClick={handleCancel}
              className="px-4 py-2 bg-secondary rounded-lg text-sm font-bold hover:bg-border transition-colors flex items-center justify-center">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}