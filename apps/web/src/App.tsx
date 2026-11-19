import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Activity, AlertCircle, ArrowRight, Bot, CheckCircle2, ChevronRight,
  Headset, KeyRound, Laptop, Mail, Menu, MessageCircle, Printer,
  Send, ShieldCheck, Sparkles, Wifi, X
} from "lucide-react";

type Role = "user" | "assistant";
type Mode = "demo" | "ai" | "protected";
type Entry = { id: number; role: Role; content: string; mode?: Mode };
type ApiResult = { reply: string; mode: Mode; category: string | null };
const quickTopics = [
  { id: "conectividad", title: "Conexión e Internet", desc: "Red, Wi-Fi y navegación", icon: Wifi, prompt: "Mi equipo no puede conectarse a Internet." },
  { id: "impresion", title: "Impresoras", desc: "Documentos y trabajos", icon: Printer, prompt: "Envío un documento pero la impresora no imprime." },
  { id: "acceso", title: "Inicio de sesión", desc: "Acceso a cuentas", icon: KeyRound, prompt: "No puedo iniciar sesión en mi cuenta de trabajo." },
  { id: "correo", title: "Correo y Office", desc: "Mensajes y herramientas", icon: Mail, prompt: "No puedo enviar correos desde Outlook." },
  { id: "aplicaciones", title: "Aplicaciones", desc: "Errores y rendimiento", icon: Laptop, prompt: "Una aplicación de oficina se congela cuando intento utilizarla." }
];
const welcome: Entry = {
  id: 0, role: "assistant",
  content: "¡Hola! Soy SoporteTIC AI, tu asistente de orientación tecnológica. Puedo ayudarte a identificar problemas frecuentes y sugerir verificaciones seguras. ¿Qué inconveniente tienes hoy?"
};
export default function App() {
  const [entries, setEntries] = useState<Entry[]>([welcome]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [serverMode, setServerMode] = useState<"demo" | "ai" | "offline">("offline");
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fetch("/api/health")
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data: { mode: "demo" | "ai" }) => setServerMode(data.mode))
      .catch(() => setServerMode("offline"));
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [entries, busy]);
  async function send(message = draft) {
    const text = message.trim();
    if (!text || busy || text.length > 1200) return;
    const history = entries.filter((entry) => entry.id !== 0)
      .slice(-8).map((entry) => ({ role: entry.role, content: entry.content }));
    setEntries((prev) => [...prev, { id: Date.now(), role: "user", content: text }]);
    setDraft(""); setError(""); setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history })
      });
      const data = await response.json() as ApiResult & { error?: string };
      if (!response.ok) throw new Error(data.error || "No se pudo procesar la consulta.");
      setEntries((prev) => [...prev, { id: Date.now() + 1, role: "assistant", content: data.reply, mode: data.mode }]);
      if (data.mode !== "protected") setServerMode(data.mode);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrió un error de conexión.");
    } finally { setBusy(false); }
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); void send(); }
  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault(); void send();
    }
  }
  function chooseTopic(prompt: string) {
    setDraft(prompt); setMobileMenu(false); document.getElementById("composer")?.focus();
  }
  return <div className="shell">
    {mobileMenu && <button className="screen-overlay" type="button" aria-label="Cerrar menú" onClick={() => setMobileMenu(false)} />}
    <aside className={"sidebar" + (mobileMenu ? " sidebar-open" : "")}>
      <div className="brand">
        <div className="brand-icon"><Headset size={26} /></div>
        <div><div className="brand-name">SoporteTIC <span>AI</span></div><div className="brand-subtitle">Asistente de orientación TIC</div></div>
        <button className="sidebar-close icon-button" type="button" aria-label="Cerrar menú" onClick={() => setMobileMenu(false)}><X size={20} /></button>
      </div>
      <div className="sidebar-separator" /><div className="sidebar-label">TU ESPACIO</div>
      <div className="sidebar-selected"><MessageCircle size={18} /> Nueva consulta <ChevronRight size={16} /></div>
      <div className="sidebar-label categories-title">CATEGORÍAS DE SOPORTE</div>
      <nav aria-label="Categorías de incidencias" className="sidebar-topics">
        {quickTopics.map((topic) => {
          const Icon = topic.icon;
          return <button type="button" key={topic.id} onClick={() => chooseTopic(topic.prompt)}>
            <Icon size={18} /><span>{topic.title}</span><ArrowRight className="topic-arrow" size={15} />
          </button>;
        })}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-info"><ShieldCheck size={20} />
        <div><strong>Tu seguridad primero</strong><p>Nunca compartas contraseñas, códigos ni información confidencial.</p></div>
      </div>
      <div className="sidebar-bottom"><span className="online-dot" /> Proyecto académico · ITLA</div>
    </aside>
    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-left">
          <button type="button" className="menu-button icon-button" aria-label="Abrir menú" onClick={() => setMobileMenu(true)}><Menu size={23} /></button>
          <div className="small-logo"><Headset size={19} /></div>
          <div><h1>Centro de orientación</h1><p>Asistencia técnica de primer nivel</p></div>
        </div>
        <div className={"mode-pill mode-" + serverMode}><span className="status-dot" />
          {serverMode === "ai" ? "IA conectada" : serverMode === "demo" ? "Modo demostración" : "API sin conexión"}
        </div>
      </header>
      <div className="conversation" role="log" aria-label="Conversación de soporte" aria-live="polite">
        {entries.length === 1 && <>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-decoration" /><div className="hero-icon"><Sparkles size={27} /></div>
            <p className="hero-eyebrow">BIENVENIDO A SOPORTETIC AI</p>
            <h2 id="hero-title">¿En qué podemos ayudarte <span>hoy?</span></h2>
            <p>Resuelve dudas tecnológicas comunes con orientación paso a paso, clara y segura.</p>
            <div className="hero-tags"><span><CheckCircle2 size={15} /> Guías prácticas</span><span><ShieldCheck size={15} /> Orientación segura</span></div>
          </section>
          <section className="suggestions" aria-label="Consultas frecuentes">
            <div className="suggestions-heading"><h3>Explora soluciones</h3><span>Selecciona una categoría para comenzar</span></div>
            <div className="suggestion-grid">
              {quickTopics.slice(0, 4).map((topic) => {
                const Icon = topic.icon;
                return <button key={topic.id} className="suggestion-card" type="button" onClick={() => chooseTopic(topic.prompt)}>
                  <div className="suggestion-icon"><Icon size={21} /></div>
                  <strong>{topic.title}</strong><small>{topic.desc}</small><ArrowRight size={17} className="suggestion-arrow" />
                </button>;
              })}
            </div>
          </section>
        </>}
        {entries.length > 1 && <div className="chat-list">
          {entries.map((entry) => <div className={"chat-item " + (entry.role === "user" ? "chat-user" : "chat-assistant")} key={entry.id}>
            <div className="chat-avatar">{entry.role === "assistant" ? <Bot size={19} /> : "TÚ"}</div>
            <div className="chat-content">
              <div className="chat-caption">{entry.role === "assistant" ? "SoporteTIC AI" : "Tú"}
                {entry.mode === "demo" && <span className="mini-tag">Guía de demostración</span>}
                {entry.mode === "protected" && <span className="mini-tag">Aviso de seguridad</span>}
              </div>
              <div className="chat-bubble">{entry.content}</div>
            </div>
          </div>)}
          {busy && <div className="chat-item chat-assistant"><div className="chat-avatar"><Bot size={19} /></div><div className="chat-content"><div className="chat-caption">SoporteTIC AI</div><div className="chat-bubble typing"><span /><span /><span /><span className="sr-only">Preparando respuesta</span></div></div></div>}
        </div>}
        <div ref={bottom} />
      </div>
      <div className="composer-area">
        {error && <div className="error-banner" role="alert"><AlertCircle size={17} /><span>{error}</span><button type="button" aria-label="Ocultar error" onClick={() => setError("")}><X size={15} /></button></div>}
        <form className="composer" onSubmit={handleSubmit}>
          <label htmlFor="composer" className="sr-only">Describe tu incidencia</label>
          <textarea id="composer" rows={2} value={draft} onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKey} maxLength={1200} placeholder="Escribe aquí tu consulta o describe el problema..." disabled={busy} />
          <button className="send-button" type="submit" disabled={busy || !draft.trim()} aria-label="Enviar consulta"><Send size={20} /></button>
        </form>
        <div className="composer-footer"><span><Activity size={13} /> Orientación educativa · No genera tickets</span><span>{draft.length}/1200</span></div>
      </div>
    </main>
  </div>;
}
