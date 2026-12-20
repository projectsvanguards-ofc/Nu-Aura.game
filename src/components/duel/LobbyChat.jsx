import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function LobbyChat({ room, myEmail, myName }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);

  // Load existing messages
  useEffect(() => {
    if (!room?.id) return;
    (async () => {
      try {
        const msgs = await base44.entities.DuelChat.filter({ room_id: room.id }, "created_date", 100);
        setMessages(msgs);
      } catch {
        setMessages([]);
      }
    })();
  }, [room?.id]);

  // Subscribe to new messages
  useEffect(() => {
    if (!room?.id) return;
    const unsub = base44.entities.DuelChat.subscribe((event) => {
      if (event.data?.room_id !== room.id) return;
      if (event.type === "create") {
        setMessages((prev) => {
          if (prev.some((m) => m.id === event.data.id)) return prev;
          return [...prev, event.data];
        });
      } else if (event.type === "delete") {
        setMessages((prev) => prev.filter((m) => m.id !== event.data.id));
      }
    });
    return unsub;
  }, [room?.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    try {
      await base44.entities.DuelChat.create({
        room_id: room.id,
        room_code: room.code,
        sender_email: myEmail,
        sender_name: myName,
        message: text,
      });
    } catch {
      setInput(text);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden flex flex-col" style={{ maxHeight: 320 }}>
      <div className="px-4 py-2.5 border-b border-border/50 flex items-center gap-2">
        <span className="text-sm">💬</span>
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Chat da sala</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2 min-h-[120px]">
        {messages.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-6">Nenhuma mensagem ainda. Diga olá! 👋</p>
        ) : (
          messages.map((m) => {
            const isMine = m.sender_email === myEmail;
            return (
              <div key={m.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] ${isMine ? "items-end" : "items-start"} flex flex-col`}>
                  {!isMine && (
                    <span className="text-[10px] font-bold text-muted-foreground mb-0.5 px-1">{m.sender_name}</span>
                  )}
                  <div className={`px-3 py-1.5 rounded-2xl text-sm break-words ${
                    isMine
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-secondary text-secondary-foreground rounded-bl-sm"
                  }`}>
                    {m.message}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="px-3 py-2 border-t border-border/50 flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={200}
          placeholder="Digite uma mensagem..."
          className="flex-1 bg-background border border-border rounded-full px-4 py-2 text-sm outline-none focus:border-primary"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="p-2.5 bg-primary text-primary-foreground rounded-full disabled:opacity-40 hover:bg-primary/90 transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}