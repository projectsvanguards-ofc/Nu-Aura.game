import { useState, useEffect, useRef } from "react";

export default function ChatBox({ messages, onSend, myEmail }) {
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText("");
  };

  return (
    <div className="flex flex-col">
      <div ref={scrollRef} className="overflow-y-auto space-y-2 px-3 py-3 min-h-[300px] max-h-[50vh]">
        {messages.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-8">Nenhuma mensagem ainda. Diga olá! 👋</p>
        ) : (
          messages.map((m) => {
            const mine = m.sender_email === myEmail;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-2xl px-3 py-2 ${mine ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-secondary text-foreground rounded-bl-sm"}`}>
                  {!mine && <p className="text-xs font-bold text-muted-foreground mb-0.5">{m.sender_name}</p>}
                  <p className="text-sm break-words whitespace-pre-wrap">{m.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
      <div className="flex gap-2 p-3 border-t border-border">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Digite uma mensagem..."
          className="flex-1 bg-input rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
          maxLength={200}
        />
        <button onClick={handleSend} className="px-4 py-2.5 rounded-full bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 transition-colors">
          Enviar
        </button>
      </div>
    </div>
  );
}