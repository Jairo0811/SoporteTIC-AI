import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Activity, AlertCircle, ArrowRight, Bot, CheckCircle2, ChevronRight,
  Headset, KeyRound, Laptop, Mail, Menu, MessageCircle, Printer,
  Send, ShieldCheck, Sparkles, Wifi, X
} from "lucide-react";

type Role = "user" | "assistant";
type Mode = "demo" | "ai" | "protected";
type Reference = { id: string; title: string; url: string };
type Entry = { id: number; role: Role; content: string; mode?: Mode; references?: Reference[]; providerLabel?: string; omitFromHistory?: boolean };
type Provider = { id: string; label: string; configured: boolean; model: string | null; experimental: boolean };
type ApiResult = { reply: string; mode: Mode; category: string | null; references?: Reference[]; provider?: string; model?: string | null };
const quickTopics = [
  { id: "conectividad", title: "Conexión e Internet", desc: "Red, Wi-Fi y navegación", icon: Wifi, prompt: "Mi equipo no puede conectarse a Internet." },
  { id: "impresion", title: "Impresoras", desc: "Documentos y trabajos", icon: Printer, prompt: "Envío un documento pero la impresora no imprime." },
  { id: "acceso", title: "Inicio de sesión", desc: "Acceso a cuentas", icon: KeyRound, prompt: "No puedo iniciar sesión en mi cuenta de trabajo." },
  { id: "correo", title: "Correo y Office", desc: "Mensajes y herramientas", icon: Mail, prompt: "No puedo enviar correos desde Outlook." },
  { id: "aplicaciones", title: "Aplicaciones", desc: "Errores y rendimiento", icon: Laptop, prompt: "Una aplicación de oficina se congela cuando intento utilizarla." }
];
// Protección preliminar del navegador. El backend valida de nuevo; no detecta todos los datos sensibles.
function looksLikeSecret(message: string) {
  const raw = message.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return /(?:^|[\s,;])(?:mi\s+)?(?:contrasena|password|clave(?:\s+de\s+acceso)?|token|api[\s_-]*key|otp|codigo(?:\s+de\s+verificacion)?)\s*(?:(?:actual|personal)\s*)?(?:es|:|=|->)\s*\S{3,}/i.test(raw)
    || /\b(?:bearer\s+\S{12,}|sk-(?:proj-)?[a-z0-9_-]{12,})\b/i.test(raw);
}
function RichContent({ content }: { content: string }) {
  return <div className="message-rich">
    {content.split("\n").map((line, index) =>
      <div key={index} className={/^\d+\.\s/.test(line) ? "message-step" : undefined}>
        {line.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) =>
          part.startsWith("**") && part.endsWith("**")
            ? <strong key={partIndex}>{part.slice(2, -2)}</strong>
            : <span key={partIndex}>{part}</span>
        )}
      </div>
    )}
  </div>;
}
const welcome: Entry = {
  id: 0, role: "assistant",
  content: "¡Hola! Soy SoporteTIC AI, tu asistente de orientación tecnológica. Puedo ayudarte a identificar problemas frecuentes y sugerir verificaciones seguras. ¿Qué inconveniente tienes hoy?"
};
export default function App() {
  const [entries, setEntries] = useState<Entry[]>([welcome]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [serverMode, setServerMode] = useState<"demo" | "configured" | "ai" | "offline" | "unconfigured">("offline");
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provider, setProvider] = useState("demo");
  const activeProvider = providers.find(p => p.id === provider);
  const [error, setError] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const conversationVersion = useRef(0);
  const pendingRequest = useRef<AbortController | null>(null);
  function newConversation() {
    conversationVersion.current += 1;
    pendingRequest.current?.abort();
    pendingRequest.current = null;
    setEntries([welcome]);
    setDraft("");
    setBusy(false);
    setError("");
    setMobileMenu(false);
  }
  useEffect(() => {
    fetch("/api/providers")
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data: { defaultProvider: string; providers: Provider[] }) => {
        setProviders(data.providers);
        setProvider(data.defaultProvider);
        setServerMode(data.defaultProvider === "demo" ? "demo" : data.providers.find(p => p.id === data.defaultProvider)?.configured ? "configured" : "unconfigured");
      })
      .catch(() => setServerMode("offline"));
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [entries, busy]);
  async function send(message = draft) {
    const text = message.trim();
    if (!text || busy || text.length > 1200 || !activeProvider?.configured) return;
    if (looksLikeSecret(text)) {
      setDraft("");
      setError("Por seguridad se descartó la consulta: parecía contener una contraseña, token o código. Vuelve a escribirla sin credenciales.");
      return;
    }
    const version = conversationVersion.current;
    const requestId = nextId.current++;
    const history = entries.filter((entry) => entry.id !== 0 && !entry.omitFromHistory)
      .slice(-8).map((entry) => ({ role: entry.role, content: entry.content }));
    const controller = new AbortController();
    pendingRequest.current = controller;
    setEntries((prev) => [...prev, { id: requestId, role: "user", content: text }]);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history, provider }),
        signal: controller.signal
      });
      const data = await response.json() as ApiResult & { error?: string };
      if (version !== conversationVersion.current) return;
      if (!response.ok) throw new Error(data.error || "No se pudo procesar la consulta.");
      setEntries((prev) => [
        ...prev.map((entry) => entry.id === requestId && data.mode === "protected"
          ? { ...entry, content: "[Consulta omitida por seguridad]", omitFromHistory: true }
          : entry),
        {
          id: nextId.current++, role: "assistant", content: data.reply, mode: data.mode,
          references: data.references,
          providerLabel: data.mode === "ai" ? activeProvider?.label + (data.model ? " · " + data.model : "") : undefined,
          omitFromHistory: data.mode === "protected"
        }
      ]);
      if (data.mode === "ai" || data.mode === "demo") setServerMode(data.mode);
    } catch (caught) {
      if (version !== conversationVersion.current || controller.signal.aborted) return;
      setEntries((prev) => prev.filter((entry) => entry.id !== requestId));
      setDraft(text);
      setServerMode(provider === "demo" ? "demo" : "configured");
      setError(caught instanceof Error ? caught.message : "Ocurrió un error de conexión.");
    } finally {
      if (version === conversationVersion.current) {
        setBusy(false);
        pendingRequest.current = null;
      }
    }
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
      <button type="button" className="sidebar-selected" onClick={newConversation}><MessageCircle size={18} /> Nueva consulta <ChevronRight size={16} /></button>
      <div className="provider-control">
        <label htmlFor="ai-provider">PROVEEDOR DE IA</label>
        <select id="ai-provider" value={provider} disabled={busy || !providers.length} onChange={(event) => {
          const id = event.target.value;
          newConversation();
          setProvider(id);
          setServerMode(id === "demo" ? "demo" : providers.find(p => p.id === id)?.configured ? "configured" : "unconfigured");
        }}>
          {providers.map(p => <option key={p.id} value={p.id} disabled={!p.configured && p.id !== provider}>{p.label}{p.experimental ? " (beta)" : ""}{!p.configured ? " · Sin configurar" : ""}</option>)}
        </select>
        <p>{provider === "copilot" ? "Solo cuenta de laboratorio autorizada." : "Cambiar el proveedor inicia un chat nuevo."}</p>
      </div>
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
          {serverMode === "ai" ? (activeProvider?.label || "IA") + " · Verificada" : serverMode === "configured" ? "IA configurada (sin probar)" : serverMode === "demo" ? "Modo demostración" : serverMode === "unconfigured" ? "Sin configurar" : "API sin conexión"}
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
                {entry.providerLabel && <span className="mini-tag">{entry.providerLabel}</span>}
                {entry.mode === "demo" && <span className="mini-tag">Guía de demostración</span>}
                {entry.mode === "protected" && <span className="mini-tag">Aviso de seguridad</span>}
              </div>
              <div className="chat-bubble"><RichContent content={entry.content} />{entry.references?.length ? <div style={{marginTop: 12, borderTop: "1px solid #d7e0ef", paddingTop: 10}}><strong>Referencia de consulta complementaria</strong>{entry.references.map(ref => <div key={ref.id}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title}</a></div>)}</div> : null}</div>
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
          <button className="send-button" type="submit" disabled={busy || !draft.trim() || !activeProvider?.configured} aria-label="Enviar consulta"><Send size={20} /></button>
        </form>
        <div className="composer-footer"><span><Activity size={13} /> Orientación educativa · No genera tickets</span><span>{draft.length}/1200</span></div>
      </div>
    </main>
  </div>;
}
