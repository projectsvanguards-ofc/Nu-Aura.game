import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Swords, Sparkles, Globe, Users, Copy, Check, Wifi } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import {
  createRoom, findRoomByCode, joinRoom, getPendingChallenges,
  cancelRoom, getRoom, subscribeRoom,
} from "../lib/onlineDuel";
import { getAura } from "../lib/auraStore";
import OnlineCardDuel from "../components/duel/OnlineCardDuel";
import LobbyChat from "../components/duel/LobbyChat";
import ChestReward from "../components/ChestReward";
import { CHESTS } from "../lib/chests";
import { addDuelRecord, addTotalAuraEarned } from "../lib/duelHistory";
import { addDuelWin } from "../lib/trophies";

export default function OnlineDuel() {
  const { user, isGuest } = useAuth();
  const [phase, setPhase] = useState("lobby"); // lobby | waiting | duel
  const [room, setRoom] = useState(null);
  const [mode, setMode] = useState("code"); // code | friend
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState("");
  const [friends, setFriends] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState(null); // { iWon, tie }
  const [showChest, setShowChest] = useState(false);

  const myEmail = user?.email;
  const myName = user?.full_name || "Jogador";

  // Load friends + pending challenges
  useEffect(() => {
    if (!myEmail || isGuest) return;
    (async () => {
      const fs = await base44.entities.Friendship.filter({
        $or: [{ requester_email: myEmail }, { receiver_email: myEmail }],
      });
      const accepted = fs.filter((f) => f.status === "accepted");
      const friendEmails = accepted.map((f) => (f.requester_email === myEmail ? f.receiver_email : f.requester_email));
      if (friendEmails.length) {
        const profiles = await Promise.all(friendEmails.map((e) => base44.entities.PlayerProfile.filter({ user_email: e })));
        setFriends(profiles.flat());
      }
      const ch = await getPendingChallenges(myEmail);
      setChallenges(ch);
    })();
  }, [myEmail, isGuest]);

  // While waiting, subscribe to room to detect when guest joins
  useEffect(() => {
    if (phase !== "waiting" || !room) return;
    const unsub = subscribeRoom(room.id, (updated) => {
      if (updated.status === "playing") {
        setRoom({ ...room, ...updated });
        setPhase("duel");
      }
    });
    return unsub;
  }, [phase, room]);

  // Guest mode / not authenticated
  if (isGuest || !myEmail) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <Globe className="w-12 h-12 text-primary mb-3" />
        <h2 className="text-xl font-black mb-1">Duelo Online</h2>
        <p className="text-muted-foreground text-sm mb-6">
          O duelo online requer uma conta conectada. Saia do modo convidado para jogar contra amigos online.
        </p>
        <Link to="/" className="text-sm text-primary hover:underline">← Voltar ao início</Link>
      </div>
    );
  }

  const handleCreate = async (isFriend = false, guestEmail = "") => {
    const newRoom = await createRoom({ hostEmail: myEmail, hostName: myName, guestEmail, isFriend });
    setRoom(newRoom);
    setPhase("waiting");
  };

  const handleJoin = async () => {
    setJoinError("");
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    const found = await findRoomByCode(code);
    if (!found) { setJoinError("Sala não encontrada."); return; }
    if (found.status !== "waiting") { setJoinError("Sala já fechada."); return; }
    if (found.guest_email && found.guest_email !== myEmail) { setJoinError("Sala reservada para outro jogador."); return; }
    if (found.host_email === myEmail) { setJoinError("Você é o dono desta sala."); return; }
    const joined = await joinRoom(found.id, myEmail, myName);
    setRoom(joined);
    setPhase("duel");
  };

  const handleAcceptChallenge = async (ch) => {
    const joined = await joinRoom(ch.id, myEmail, myName);
    setRoom(joined);
    setPhase("duel");
  };

  const handleLeave = async () => {
    if (room && phase === "waiting") await cancelRoom(room.id);
    setRoom(null);
    setPhase("lobby");
    setResult(null);
    setShowChest(false);
  };

  const handleDuelDone = ({ iWon, tie }) => {
    setResult({ iWon, tie });
    const opponentName = myEmail === room?.host_email ? room?.guest_name : room?.host_name;
    if (iWon) {
      addTotalAuraEarned(500);
      addDuelWin();
      addDuelRecord({ gameMode: "Duelo Online", result: "win", auraDelta: 500, opponent: opponentName || "Online" });
      setShowChest(true);
    } else if (tie) {
      addDuelRecord({ gameMode: "Duelo Online", result: "tie", auraDelta: 0, opponent: opponentName || "Online" });
    } else {
      addDuelRecord({ gameMode: "Duelo Online", result: "loss", auraDelta: 0, opponent: opponentName || "Online" });
    }
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(room?.code || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link to="/duel" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            <span className="font-black text-xl">Duelo Online</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary text-sm">{getAura().toLocaleString("pt-BR")}</span>
        </div>
      </header>

      <AnimatePresence>
        {showChest && <ChestReward chest={CHESTS.ouro} onClose={() => setShowChest(false)} />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {/* LOBBY */}
        {phase === "lobby" && (
          <motion.div key="lobby" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-md mx-auto px-4 py-8">
            <div className="text-center mb-8">
              <div className="text-5xl mb-3">🌐</div>
              <h2 className="text-2xl font-black mb-1">Duelo Online</h2>
              <p className="text-muted-foreground text-sm">Desafie um amigo ou crie uma sala por código. Melhor de 3 rounds!</p>
            </div>

            {/* Pending challenges */}
            {challenges.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Desafios recebidos</h3>
                <div className="space-y-2">
                  {challenges.map((ch) => (
                    <div key={ch.id} className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3">
                      <span className="text-2xl">⚔️</span>
                      <div className="flex-1">
                        <p className="font-bold text-sm">{ch.host_name} te desafiou!</p>
                        <p className="text-xs text-muted-foreground">Código: {ch.code}</p>
                      </div>
                      <button onClick={() => handleAcceptChallenge(ch)}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90">
                        Aceitar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mode tabs */}
            <div className="flex gap-2 mb-4">
              <button onClick={() => setMode("code")}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === "code" ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"}`}>
                <Globe className="w-4 h-4 inline mr-1" /> Sala por código
              </button>
              <button onClick={() => setMode("friend")}
                className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${mode === "friend" ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"}`}>
                <Users className="w-4 h-4 inline mr-1" /> Desafiar amigo
              </button>
            </div>

            {/* Create room (code) */}
            {mode === "code" && (
              <div className="space-y-4">
                <button onClick={() => handleCreate(false)}
                  className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
                  🎲 CRIAR NOVA SALA
                </button>
                <div className="border-t border-border pt-4">
                  <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Entrar com código</h3>
                  <div className="flex gap-2">
                    <input value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} maxLength={6}
                      placeholder="ABC123"
                      className="flex-1 bg-card border border-border rounded-xl px-3 py-3 text-lg font-black tracking-widest text-center outline-none focus:border-primary"
                    />
                    <button onClick={handleJoin} className="px-5 py-3 bg-secondary border border-border rounded-xl font-bold text-sm hover:bg-secondary/80">
                      Entrar
                    </button>
                  </div>
                  {joinError && <p className="text-xs text-destructive mt-2 text-center">{joinError}</p>}
                </div>
              </div>
            )}

            {/* Challenge friend */}
            {mode === "friend" && (
              <div>
                {friends.length === 0 ? (
                  <div className="text-center py-8 bg-card border border-border rounded-2xl">
                    <Users className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Você ainda não tem amigos. Adicione amigos no seu Perfil para desafiá-los!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {friends.map((f) => (
                      <div key={f.id} className="flex items-center gap-3 bg-card border border-border rounded-xl px-4 py-3">
                        <span className="text-2xl">{f.avatar_emoji || "🗿"}</span>
                        <div className="flex-1">
                          <p className="font-bold text-sm">{f.display_name}</p>
                          <p className="text-xs text-muted-foreground">{(f.aura || 0).toLocaleString("pt-BR")} ✨</p>
                        </div>
                        <button onClick={() => handleCreate(true, f.user_email)}
                          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-bold hover:bg-primary/90">
                          ⚔️ Desafiar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* WAITING (host) */}
        {phase === "waiting" && room && (
          <motion.div key="waiting" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-md mx-auto px-4 py-12 text-center">
            <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
              className="text-6xl mb-4">⏳</motion.div>
            <h2 className="text-2xl font-black mb-1">Aguardando oponente</h2>
            <p className="text-muted-foreground text-sm mb-6">Compartilhe o código abaixo para um amigo entrar</p>

            <div className="bg-card border-2 border-dashed border-primary/40 rounded-2xl p-6 mb-4">
              <p className="text-xs text-muted-foreground mb-2">Código da sala</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl font-black tracking-[0.3em] text-primary">{room.code}</span>
                <button onClick={copyCode}
                  className="p-2 bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {room.is_friend_challenge && (
              <div className="flex items-center justify-center gap-2 text-sm text-yellow-400 mb-4">
                <Wifi className="w-4 h-4" /> Convite enviado para {room.guest_email}
              </div>
            )}

            <button onClick={handleLeave}
              className="text-sm text-muted-foreground hover:text-destructive transition-colors mb-6">
              Cancelar sala
            </button>

            <LobbyChat room={room} myEmail={myEmail} myName={myName} />
          </motion.div>
        )}

        {/* DUEL */}
        {phase === "duel" && room && (
          <motion.div key="duel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="py-6">
            {!result ? (
              <OnlineCardDuel room={room} myEmail={myEmail} onDone={handleDuelDone} />
            ) : (
              <div className="max-w-sm mx-auto px-4 py-12 text-center">
                <div className="text-7xl mb-4">{result.tie ? "🤝" : result.iWon ? "🏆" : "😢"}</div>
                <h2 className="text-3xl font-black mb-2">{result.tie ? "Empate!" : result.iWon ? "Você venceu!" : "Você perdeu!"}</h2>
                {result.iWon && !showChest && (
                  <p className="text-yellow-400 text-sm font-bold mb-4">🎁 Baú liberado — abra abaixo!</p>
                )}
                <button onClick={handleLeave}
                  className="w-full py-4 rounded-2xl font-black text-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-all">
                  Voltar ao lobby
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}