import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, LogOut, Globe } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import {
  listClubs, getMyMembership, createClub, joinClub, leaveClub,
  getClubChat, sendClubChat, subscribeClubChat,
  getWorldChat, sendWorldChat, subscribeWorldChat,
} from "../lib/clubs";
import ChatBox from "../components/ChatBox";

export default function Clubes() {
  const { user, isGuest } = useAuth();
  const myEmail = user?.email;
  const myName = user?.full_name || "Jogador";

  const [tab, setTab] = useState("clube");
  const [club, setClub] = useState(null);
  const [membership, setMembership] = useState(null);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [clubMessages, setClubMessages] = useState([]);
  const [worldMessages, setWorldMessages] = useState([]);

  const loadClubs = async () => setClubs(await listClubs());

  const loadMyClub = async () => {
    if (!myEmail) return;
    const m = await getMyMembership(myEmail);
    setMembership(m);
    if (m) {
      const c = await base44.entities.Club.get(m.club_id);
      setClub(c);
      setClubMessages(await getClubChat(m.club_id));
    } else {
      setClub(null);
    }
  };

  useEffect(() => {
    if (!myEmail || isGuest) { setLoading(false); return; }
    (async () => {
      await Promise.all([loadClubs(), loadMyClub()]);
      setWorldMessages(await getWorldChat());
      setLoading(false);
    })();
  }, [myEmail, isGuest]);

  // Real-time club chat
  useEffect(() => {
    if (!membership) return;
    const unsub = subscribeClubChat(membership.club_id, (event) => {
      if (event.type === "create") setClubMessages((prev) => [...prev, event.data]);
    });
    return unsub;
  }, [membership]);

  // Real-time world chat
  useEffect(() => {
    const unsub = subscribeWorldChat((event) => {
      if (event.type === "create") setWorldMessages((prev) => [...prev, event.data]);
    });
    return unsub;
  }, []);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    await createClub({ name: newName.trim(), description: newDesc.trim(), founderEmail: myEmail, founderName: myName });
    setShowCreate(false);
    setNewName("");
    setNewDesc("");
    await loadMyClub();
    await loadClubs();
  };

  const handleJoin = async (c) => {
    try {
      await joinClub(c, myEmail, myName);
      await loadMyClub();
      await loadClubs();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleLeave = async () => {
    await leaveClub(club, membership);
    setClub(null);
    setMembership(null);
    setClubMessages([]);
    await loadClubs();
  };

  if (isGuest || !myEmail) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <p className="text-5xl mb-4">🔐</p>
        <h2 className="font-black text-xl mb-2">Clubes precisam de conta</h2>
        <p className="text-sm text-muted-foreground mb-6">Saia do modo visitante para criar e entrar em clubes.</p>
        <Link to="/" className="px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-bold text-sm">← Voltar</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <span className="font-black text-xl">🏆 Clubes</span>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-4">
        {/* Tab toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setTab("clube")}
            className={`flex-1 py-2.5 rounded-2xl font-bold text-sm transition-all ${tab === "clube" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
          >
            🏠 Clube
          </button>
          <button
            onClick={() => setTab("mundial")}
            className={`flex-1 py-2.5 rounded-2xl font-bold text-sm transition-all ${tab === "mundial" ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}
          >
            🌍 Mundial
          </button>
        </div>

        {tab === "clube" ? (
          club ? (
            <div>
              <div className={`flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r ${club.color} bg-opacity-10 border border-border mb-3`}>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${club.color} flex items-center justify-center text-2xl`}>{club.emoji}</div>
                <div className="flex-1">
                  <p className="font-black">{club.name}</p>
                  <p className="text-xs text-muted-foreground">{club.member_count} membros</p>
                </div>
                <button onClick={handleLeave} className="text-xs text-muted-foreground hover:text-red-400 font-bold flex items-center gap-1">
                  <LogOut className="w-3.5 h-3.5" /> Sair
                </button>
              </div>
              {club.description && <p className="text-sm text-muted-foreground mb-3 px-1">{club.description}</p>}
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <ChatBox messages={clubMessages} onSend={(msg) => sendClubChat(membership.club_id, myEmail, myName, msg)} myEmail={myEmail} />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm">Clubes disponíveis</h3>
                <button onClick={() => setShowCreate(true)} className="flex items-center gap-1 text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full">
                  <Plus className="w-3.5 h-3.5" /> Criar
                </button>
              </div>
              <div className="space-y-2">
                {clubs.length === 0 ? (
                  <p className="text-center text-muted-foreground text-sm py-8">Nenhum clube ainda. Crie o primeiro!</p>
                ) : clubs.map((c) => (
                  <div key={c.id} className="flex items-center gap-3 p-3 rounded-2xl border border-border bg-card">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-xl`}>{c.emoji}</div>
                    <div className="flex-1">
                      <p className="font-bold text-sm">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.member_count} membros · {c.founder_name}</p>
                    </div>
                    <button onClick={() => handleJoin(c)} className="text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full hover:bg-primary/20">
                      Entrar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : (
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-3 py-2 border-b border-border flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <p className="text-sm font-bold">Chat Mundial</p>
            </div>
            <ChatBox messages={worldMessages} onSend={(msg) => sendWorldChat(myEmail, myName, msg)} myEmail={myEmail} />
          </div>
        )}
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-3xl p-5 w-full max-w-sm"
            >
              <h3 className="font-black text-lg mb-4">Criar Clube</h3>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nome do clube"
                className="w-full bg-input rounded-xl px-4 py-3 text-sm mb-3 outline-none focus:ring-2 focus:ring-primary"
                maxLength={30}
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Descrição (opcional)"
                className="w-full bg-input rounded-xl px-4 py-3 text-sm mb-4 outline-none focus:ring-2 focus:ring-primary resize-none"
                rows={2}
                maxLength={100}
              />
              <div className="flex gap-2">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-3 rounded-xl bg-secondary text-muted-foreground font-bold text-sm">Cancelar</button>
                <button onClick={handleCreate} className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm">Criar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}