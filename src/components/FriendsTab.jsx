import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, UserPlus, Check, X, Search, Sparkles, Zap, ArrowRightLeft } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getAura } from "../lib/auraStore";
import { getTotalXp } from "../lib/xpSystem";
import { getCurrentLevel } from "./BattlePass";
import CardTradeModal from "./CardTradeModal";

export default function FriendsTab({ user }) {
  const [tab, setTab] = useState("friends"); // friends | search | requests
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [tradeFriend, setTradeFriend] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allFriendships, setAllFriendships] = useState([]);

  const myEmail = user?.email;

  useEffect(() => {
    if (!myEmail) return;
    loadData();
    syncMyProfile();
  }, [myEmail]);

  const syncMyProfile = async () => {
    const existing = await base44.entities.PlayerProfile.filter({ user_email: myEmail });
    const profileData = {
      user_email: myEmail,
      display_name: user.full_name || "Jogador",
      aura: getAura(),
      xp: getTotalXp(),
      bp_level: getCurrentLevel(getTotalXp()),
      avatar_emoji: "🗿"
    };
    if (existing.length > 0) {
      await base44.entities.PlayerProfile.update(existing[0].id, profileData);
    } else {
      await base44.entities.PlayerProfile.create(profileData);
    }
  };

  const loadData = async () => {
    setLoading(true);
    const fs = await base44.entities.Friendship.filter({
      $or: [{ requester_email: myEmail }, { receiver_email: myEmail }]
    });
    setAllFriendships(fs);

    const accepted = fs.filter((f) => f.status === "accepted");
    const pendingReceived = fs.filter((f) => f.status === "pending" && f.receiver_email === myEmail);

    // Load friend profiles
    const friendEmails = accepted.map((f) => f.requester_email === myEmail ? f.receiver_email : f.requester_email);
    if (friendEmails.length > 0) {
      const profiles = await Promise.all(friendEmails.map((e) => base44.entities.PlayerProfile.filter({ user_email: e })));
      setFriends(profiles.flat());
    } else {
      setFriends([]);
    }

    // Load pending requester profiles
    if (pendingReceived.length > 0) {
      const reqEmails = pendingReceived.map((f) => f.requester_email);
      const profiles = await Promise.all(reqEmails.map((e) => base44.entities.PlayerProfile.filter({ user_email: e })));
      setPending(profiles.flat().map((p, i) => ({ ...p, _friendshipId: pendingReceived[i]?.id })));
    } else {
      setPending([]);
    }

    setLoading(false);
  };

  const searchPlayers = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    const all = await base44.entities.PlayerProfile.list();
    const q = searchQuery.trim().toLowerCase();
    const results = all.filter((p) =>
      p.user_email !== myEmail &&
      (p.display_name || "").toLowerCase().includes(q)
    );
    setSearchResults(results);
    setLoading(false);
  };

  const sendRequest = async (targetEmail) => {
    if (!myEmail) return;
    const already = allFriendships.find(
      (f) => (f.requester_email === myEmail && f.receiver_email === targetEmail) ||
              (f.requester_email === targetEmail && f.receiver_email === myEmail)
    );
    if (already) return;
    await base44.entities.Friendship.create({ requester_email: myEmail, receiver_email: targetEmail, status: "pending" });
    await loadData();
  };

  const acceptRequest = async (friendship) => {
    await base44.entities.Friendship.update(friendship._friendshipId, { status: "accepted" });
    await loadData();
  };

  const rejectRequest = async (friendship) => {
    await base44.entities.Friendship.delete(friendship._friendshipId);
    await loadData();
  };

  const getFriendshipStatus = (targetEmail) => {
    const f = allFriendships.find(
      (fs) => (fs.requester_email === myEmail && fs.receiver_email === targetEmail) ||
               (fs.requester_email === targetEmail && fs.receiver_email === myEmail)
    );
    if (!f) return "none";
    return f.status === "accepted" ? "friends" : f.requester_email === myEmail ? "sent" : "received";
  };

  return (
    <>
    <AnimatePresence>
      {tradeFriend && (
        <CardTradeModal
          friend={tradeFriend}
          myEmail={myEmail}
          onClose={() => setTradeFriend(null)}
        />
      )}
    </AnimatePresence>
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-border">
        {[
          { id: "friends", label: `Amigos (${friends.length})` },
          { id: "search", label: "Buscar" },
          { id: "requests", label: `Pedidos${pending.length > 0 ? ` (${pending.length})` : ""}` },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-xs font-bold transition-colors ${tab === t.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* Friends list */}
        {tab === "friends" && (
          <div className="space-y-3">
            {loading && <p className="text-center text-sm text-muted-foreground py-4">Carregando...</p>}
            {!loading && friends.length === 0 && (
              <div className="text-center py-8">
                <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Nenhum amigo ainda. Busque jogadores!</p>
              </div>
            )}
            {friends.map((f) => (
              <motion.div key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 bg-secondary rounded-xl px-3 py-3">
                <span className="text-2xl">{f.avatar_emoji || "🗿"}</span>
                <div className="flex-1">
                  <p className="font-bold text-sm">{f.display_name}</p>
                  <div className="flex gap-3 mt-0.5">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Sparkles className="w-3 h-3 text-primary" />{(f.aura || 0).toLocaleString("pt-BR")}</span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="w-3 h-3 text-yellow-400" />{(f.xp || 0).toLocaleString("pt-BR")} XP</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs bg-yellow-500/20 text-yellow-400 font-bold px-2 py-0.5 rounded-full">Nv {f.bp_level || 0}</span>
                  <button
                    onClick={() => setTradeFriend(f)}
                    className="flex items-center gap-1 text-[10px] bg-primary/15 text-primary border border-primary/30 px-2 py-0.5 rounded-full font-bold hover:bg-primary/25 transition-colors"
                  >
                    <ArrowRightLeft className="w-2.5 h-2.5" /> Trocar
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Search */}
        {tab === "search" && (
          <div>
            <div className="flex gap-2 mb-4">
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && searchPlayers()}
                placeholder="Buscar por nome..."
                className="flex-1 bg-secondary border border-border rounded-xl px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button onClick={searchPlayers} className="px-4 py-2 bg-primary text-primary-foreground rounded-xl">
                <Search className="w-4 h-4" />
              </button>
            </div>
            {loading && <p className="text-center text-sm text-muted-foreground">Buscando...</p>}
            <div className="space-y-3">
              {searchResults.map((p) => {
                const status = getFriendshipStatus(p.user_email);
                return (
                  <div key={p.id} className="flex items-center gap-3 bg-secondary rounded-xl px-3 py-3">
                    <span className="text-2xl">{p.avatar_emoji || "🗿"}</span>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{p.display_name}</p>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Sparkles className="w-3 h-3 text-primary" />{(p.aura || 0).toLocaleString("pt-BR")} Aura</span>
                    </div>
                    {status === "none" && (
                      <button onClick={() => sendRequest(p.user_email)} className="flex items-center gap-1 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg font-bold">
                        <UserPlus className="w-3 h-3" /> Adicionar
                      </button>
                    )}
                    {status === "sent" && <span className="text-xs text-muted-foreground">Enviado</span>}
                    {status === "friends" && <span className="text-xs text-green-400 font-bold">✓ Amigo</span>}
                    {status === "received" && <span className="text-xs text-yellow-400 font-bold">Pendente</span>}
                  </div>
                );
              })}
              {!loading && searchResults.length === 0 && searchQuery && (
                <p className="text-center text-sm text-muted-foreground py-4">Nenhum jogador encontrado.</p>
              )}
            </div>
          </div>
        )}

        {/* Pending requests */}
        {tab === "requests" && (
          <div className="space-y-3">
            {!loading && pending.length === 0 && (
              <p className="text-center text-sm text-muted-foreground py-8">Nenhum pedido pendente.</p>
            )}
            {pending.map((p) => (
              <div key={p.id} className="flex items-center gap-3 bg-secondary rounded-xl px-3 py-3">
                <span className="text-2xl">{p.avatar_emoji || "🗿"}</span>
                <div className="flex-1">
                  <p className="font-bold text-sm">{p.display_name}</p>
                  <span className="text-xs text-muted-foreground">{(p.aura || 0).toLocaleString("pt-BR")} Aura</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => acceptRequest(p)} className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => rejectRequest(p)} className="p-2 bg-destructive/20 text-destructive rounded-lg hover:bg-destructive/30 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </>
  );
}