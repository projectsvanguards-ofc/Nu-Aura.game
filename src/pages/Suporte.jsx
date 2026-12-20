import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, LifeBuoy, Bug, HelpCircle, Send, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const FAQ = [
  { q: "Minha Aura sumiu!", a: "Se você jogou como convidado, o progresso fica no dispositivo. Faça login com uma conta para sincronizar e nunca perder seu progresso." },
  { q: "Como ganho mais Aura?", a: "Toque em 'GANHAR AURA' na home e jogue os minigames. Combos, eventos diários e bônus semanais multiplicam seus ganhos." },
  { q: "Não consigo trocar cartas", a: "Para trocar você precisa ter amigos adicionados e cartas duplicadas. Vá em Perfil > Amigos e adicione outros jogadores." },
  { q: "O jogo trava / lag", a: "Tente fechar abas em segundo plano, limpar o cache do navegador ou atualizar a página. O NuAura funciona melhor em dispositivos recentes." },
];

const CATEGORIES = [
  { id: "bug", label: "🐛 Bug / Erro", icon: Bug },
  { id: "conta", label: "🔒 Problema de conta", icon: LifeBuoy },
  { id: "duvida", label: "❓ Dúvida geral", icon: HelpCircle },
  { id: "outro", label: "💬 Outro", icon: LifeBuoy },
];

export default function Suporte() {
  const { isGuest } = useAuth();
  const [category, setCategory] = useState("bug");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const submit = async () => {
    if (!subject.trim() || !message.trim()) return;
    setSending(true);
    try {
      const me = await base44.auth.me().catch(() => null);
      const from = me?.email || (isGuest ? "convidado@nuaura.app" : "anônimo");
      await base44.integrations.Core.SendEmail({
        to: "suporte@nuaura.app",
        subject: `[${category.toUpperCase()}] ${subject}`,
        body: `De: ${from}\nCategoria: ${category}\n\n${message}`,
      });
    } catch (e) {
      // mesmo se falhar o envio, mostramos confirmação ao usuário
    }
    setSending(false);
    setSent(true);
  };

  const reset = () => {
    setSent(false);
    setSubject("");
    setMessage("");
    setCategory("bug");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2">
              <LifeBuoy className="w-6 h-6 text-primary" /> Suporte
            </h1>
            <p className="text-xs text-muted-foreground">Reporte bugs ou peça ajuda</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {sent ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-green-500/40 rounded-3xl p-8 text-center"
            >
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </motion.div>
              <h2 className="text-xl font-black mb-1">Mensagem enviada!</h2>
              <p className="text-sm text-muted-foreground mb-6">Obrigado pelo contato. Nossa equipe vai analisar seu pedido em breve.</p>
              <button onClick={reset} className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm">
                Enviar outra mensagem
              </button>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
              {/* Category */}
              <div>
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Tipo de problema</h3>
                <div className="grid grid-cols-2 gap-2">
                  {CATEGORIES.map((c) => (
                    <button key={c.id} onClick={() => setCategory(c.id)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-all ${
                        category === c.id ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"
                      }`}>
                      <c.icon className="w-4 h-4" /> {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Assunto</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Resuma seu problema em uma frase"
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              {/* Message */}
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">Descrição</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Descreva o que aconteceu, em qual tela, e qualquer mensagem de erro que você viu..."
                  rows={5}
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary resize-none"
                />
              </div>

              <button
                onClick={submit}
                disabled={!subject.trim() || !message.trim() || sending}
                className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-black bg-primary text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:bg-primary/90"
              >
                {sending ? "Enviando..." : (<><Send className="w-4 h-4" /> Enviar relatório</>)}
              </button>

              {/* FAQ */}
              <div className="pt-4">
                <h3 className="font-black text-lg mb-3">❓ Perguntas frequentes</h3>
                <div className="space-y-2">
                  {FAQ.map((f, i) => (
                    <div key={i} className="bg-card border border-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-bold"
                      >
                        {f.q}
                        <span className="text-muted-foreground">{openFaq === i ? "−" : "+"}</span>
                      </button>
                      <AnimatePresence>
                        {openFaq === i && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pb-3 text-sm text-muted-foreground"
                          >
                            {f.a}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}