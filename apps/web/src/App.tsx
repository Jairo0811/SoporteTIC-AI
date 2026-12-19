import { apiRequest, publicDemo } from "./api";
import { analyzeSecrets } from "../../api/src/secrets.mjs";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import {
  Activity, AlertCircle, ArrowRight, CheckCircle2, ChevronRight,
   KeyRound, Laptop, Mail, Menu, MessageCircle, Printer,
  Send, ShieldCheck, Sparkles, Wifi, X
} from "lucide-react";

import { EvaluationLab, CaptureTool, LocalHistory, type HistoryItem } from "./Tools";
import { categoryLabel } from "./categoryLabels";

type Role = "user" | "assistant";
type Mode = "demo" | "ai" | "protected" | "guided" | "out_of_scope";
type Incident = {status:string;category:string|null;summary:string;reportedFacts:string[];missingInformation:string[];recommendedSteps:{instruction:string;expectedObservation:string;warning:string|null}[];escalationReason:string|null;followUpQuestion:string|null};
type Guide = {id:string;title:string;steps:string[];escalation:string;references:Reference[]};
const STATUS:Record<string,string>={NEEDS_CLARIFICATION:"Pendiente de información",AWAITING_USER_FEEDBACK:"En diagnóstico",ESCALATION_REQUIRED:"Escalamiento recomendado",RESOLVED_BY_USER:"Resuelta según el usuario",OUT_OF_SCOPE:"Fuera del alcance",SECURITY_ALERT:"Alerta de seguridad"};
const Logo=({className=""}:{className?:string})=><img className={"product-logo "+className} src="/soportetic-icon.svg" alt="" />;
type Reference = { id: string; title: string; url: string };
type Entry = { id: number; role: Role; content: string; mode?: Mode; references?: Reference[]; providerLabel?: string; omitFromHistory?: boolean };
type Provider = { id: string; label: string; configured: boolean; model: string | null; experimental: boolean };
type ApiResult = { reply: string; mode: Mode; category: string | null; references?: Reference[]; provider?: string; model?: string | null; sessionId?:string; incident?:Incident; promptVersion?:string };
const quickTopics = [
  { id: "conectividad", title: "Conexión e Internet", desc: "Red, Wi-Fi y navegación", icon: Wifi, prompt: "Mi equipo no puede conectarse a Internet." },
  { id: "impresion", title: "Impresoras", desc: "Documentos y trabajos", icon: Printer, prompt: "Envío un documento pero la impresora no imprime." },
  { id: "acceso", title: "Inicio de sesión", desc: "Acceso a cuentas", icon: KeyRound, prompt: "No puedo iniciar sesión en mi cuenta de trabajo." },
  { id: "correo", title: "Correo y Office", desc: "Mensajes y herramientas", icon: Mail, prompt: "No puedo enviar correos desde Outlook." },
  { id: "aplicaciones", title: "Aplicaciones", desc: "Errores y rendimiento", icon: Laptop, prompt: "Una aplicación de oficina se congela cuando intento utilizarla." }
];
// Protección preliminar del navegador: misma lógica que el backend (apps/api/src/secrets.mjs).
function looksLikeSecret(message: string) {
  return analyzeSecrets(message).blocked;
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
  const [promptVersion,setPromptVersion]=useState("3.0.0");
  const [incident,setIncident]=useState<Incident|null>(null);
  const [dark,setDark]=useState(false);
  const [library,setLibrary]=useState(false);
  const [tool,setTool]=useState<"lab"|"capture"|"history"|null>(null);
  const [historyItems,setHistoryItems]=useState<HistoryItem[]>([]);
  const historyNext=useRef(0);
  const savedSession=useRef<string|null>(null);
  const [guides,setGuides]=useState<Guide[]>([]);
  const [search,setSearch]=useState("");
  const [libraryError,setLibraryError]=useState("");
  const [copied,setCopied]=useState("");
  const agentSession=useRef<string|null>(null);
  const [busy, setBusy] = useState(false);
  const [serverMode, setServerMode] = useState<"demo" | "configured" | "ai" | "offline" | "unconfigured">("offline");
  const [providers, setProviders] = useState<Provider[]>([]);
  const [provider, setProvider] = useState("demo");
  const activeProvider = providers.find(p => p.id === provider);
  const effectivePrompt=provider==="copilot"?"2.1.0":promptVersion;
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
    const previous=agentSession.current;agentSession.current=null;
    if(previous)void apiRequest("/api/agent/reset",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sessionId:previous})}).catch(()=>{});
    setIncident(null);setCopied("");setLibrary(false);setTool(null);savedSession.current=null;
    setEntries([welcome]);
    setDraft("");
    setBusy(false);
    setError("");
    setMobileMenu(false);
  }
  useEffect(() => {
    apiRequest("/api/providers")
      .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
      .then((data: { defaultProvider: string; providers: Provider[] }) => {
        setProviders(data.providers);
        setProvider(data.defaultProvider);
        setServerMode(data.defaultProvider === "demo" ? "demo" : data.providers.find(p => p.id === data.defaultProvider)?.configured ? "configured" : "unconfigured");
      })
      .catch(() => setServerMode("offline"));
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [entries, busy]);
  useEffect(()=>{if(!library)return;const controller=new AbortController();setLibraryError("");apiRequest("/api/knowledge?q="+encodeURIComponent(search),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>setGuides(d.articles)).catch(()=>{if(!controller.signal.aborted)setLibraryError("No se pudo consultar la biblioteca.");});return()=>controller.abort();},[library,search]);
  async function copyReport(text:string){try{await navigator.clipboard.writeText(text);setCopied("Copiado");}catch{setCopied("No se pudo copiar; selecciona el texto manualmente.");}}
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
      const response = await apiRequest(effectivePrompt==="3.0.0"?"/api/agent":"/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(effectivePrompt==="3.0.0"?{message:text,provider,sessionId:agentSession.current}:{ message: text, history, provider }),
        signal: controller.signal
      });
      const data = await response.json() as ApiResult & { error?: string };
      if (version !== conversationVersion.current) return;
      if (!response.ok) {
        if (response.status === 410) { agentSession.current = null; setIncident(null); } // sesión caducada: la siguiente consulta abre una nueva
        throw new Error(data.error || "No se pudo procesar la consulta.");
      }
      if(data.sessionId)agentSession.current=data.sessionId;
      setIncident(data.incident??null);
      if(data.sessionId&&data.incident&&["RESOLVED_BY_USER","ESCALATION_REQUIRED","SECURITY_ALERT"].includes(data.incident.status)&&savedSession.current!==data.sessionId){savedSession.current=data.sessionId;const item={id:++historyNext.current,category:data.incident.category,status:STATUS[data.incident.status]??data.incident.status,date:new Date().toISOString()};setHistoryItems(old=>[item,...old].slice(0,30));}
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
    setTool(null);setLibrary(false);setDraft(prompt); setMobileMenu(false); document.getElementById("composer")?.focus();
  }
  return <div className={"shell"+(dark?" theme-dark":"")}>
    {mobileMenu && <button className="screen-overlay" type="button" aria-label="Cerrar menú" onClick={() => setMobileMenu(false)} />}
    <aside className={"sidebar" + (mobileMenu ? " sidebar-open" : "")}>
      <div className="brand">
        <div className="brand-icon"><Logo/></div>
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
        <p>{publicDemo ? "Demo educativa: tus consultas permanecen en esta pestaña. No compartas datos sensibles." : provider === "copilot" ? "Solo cuenta de laboratorio autorizada." : "Cambiar el proveedor inicia un chat nuevo."}</p>
      </div>
      <div className="provider-control"><label htmlFor="prompt-version">VERSIÓN DEL AGENTE</label><select id="prompt-version" value={effectivePrompt} disabled={busy||provider==="copilot"} onChange={e=>{newConversation();setPromptVersion(e.target.value);}}><option value="3.0.0">V3 · Diagnóstico guiado</option><option value="2.1.0">V2.1 · Referencia histórica</option></select><p>{publicDemo?"V3 conserva la sesión únicamente en esta pestaña.":"V3 utiliza una sesión temporal en el servidor."} Cambiar versión reinicia la consulta.</p></div>
      <div className="workspace-actions"><button type="button" onClick={()=>{setTool(null);setLibrary(!library);setMobileMenu(false);}}>{library?"Volver al diagnóstico":"Biblioteca de conocimiento"}</button><button type="button" onClick={()=>setDark(!dark)} aria-pressed={dark}>{dark?"Modo claro":"Modo oscuro"}</button></div>
      <div className="workspace-actions">{([["lab","Evaluación de IA"],["capture","Analizar captura"],["history","Historial temporal"]] as const).map(([id,label])=><button key={id} type="button" disabled={busy||(publicDemo&&id==="capture")} title={publicDemo&&id==="capture"?"Disponible solo en la instalación local con Gemini":undefined} aria-pressed={tool===id} onClick={()=>{setLibrary(false);setTool(tool===id?null:id);setMobileMenu(false);}}>{label}</button>)}</div>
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
      <div className="sidebar-bottom"><span className="online-dot" /> Proyecto académico · ITLA · 1.0.0 RC1</div>
    </aside>
    <main className="main-panel">
      <header className="topbar">
        <div className="topbar-left">
          <button type="button" className="menu-button icon-button" aria-label="Abrir menú" onClick={() => setMobileMenu(true)}><Menu size={23} /></button>
          <div className="small-logo"><Logo/></div>
          <div><h1>Centro de diagnóstico</h1><p>{activeProvider?.label??"Sin proveedor"} · {activeProvider?.model??"Motor local"} · Prompt {effectivePrompt}</p></div>
        </div>
        <div className={"mode-pill mode-" + serverMode}><span className="status-dot" />
          {serverMode === "ai" ? (activeProvider?.label || "IA") + " · Verificada" : serverMode === "configured" ? "IA configurada (sin probar)" : serverMode === "demo" ? (publicDemo?"Demo pública · sin IA externa":"Modo demostración") : serverMode === "unconfigured" ? "Sin configurar" : "API sin conexión"}
        </div>
      </header>
      <div className="tool-persist" hidden={tool!=="lab"}><EvaluationLab providers={providers} active={tool==="lab"}/></div>
      {tool==="lab"?null:tool==="capture"?<CaptureTool enabled={Boolean(providers.find(p=>p.id==="gemini")?.configured)} onUse={text=>{newConversation();setDraft(text);}}/>:tool==="history"?<LocalHistory items={historyItems} onClear={()=>setHistoryItems([])}/>:library ? <section className="knowledge-view" aria-label="Biblioteca de conocimiento"><h2>Biblioteca de conocimiento</h2><p>Guías educativas del prototipo. No constituyen procedimientos institucionales aprobados.</p><label htmlFor="guide-search">Buscar guía</label><input id="guide-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Ej. Teams"/>{libraryError&&<p role="alert">{libraryError}</p>}{guides.map(g=><details key={g.id}><summary>{g.title}</summary><ol>{g.steps.map(s=><li key={s}>{s}</li>)}</ol><p>{g.escalation}</p>{g.references.map(r=><p key={r.id}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a></p>)}</details>)}</section> : <>
      <div className="diagnostic-layout"><div className="conversation" role="log" aria-label="Conversación de soporte" aria-live="polite">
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
            <div className="chat-avatar">{entry.role === "assistant" ? <Logo/> : "TÚ"}</div>
            <div className="chat-content">
              <div className="chat-caption">{entry.role === "assistant" ? "SoporteTIC AI" : "Tú"}
                {entry.providerLabel && <span className="mini-tag">{entry.providerLabel}</span>}
                {entry.mode === "demo" && <span className="mini-tag">Guía de demostración</span>}
                {entry.mode === "protected" && <span className="mini-tag">Aviso de seguridad</span>}
                {entry.mode === "guided" && <span className="mini-tag">Orientación local</span>}
                {entry.mode === "out_of_scope" && <span className="mini-tag">Fuera de alcance</span>}
              </div>
              <div className="chat-bubble"><RichContent content={entry.content} />{entry.references?.length ? <div style={{marginTop: 12, borderTop: "1px solid #d7e0ef", paddingTop: 10}}><strong>Referencia de consulta complementaria</strong>{entry.references.map(ref => <div key={ref.id}><a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.title}</a></div>)}</div> : null}</div>
            </div>
          </div>)}
          {busy && <div className="chat-item chat-assistant"><div className="chat-avatar"><Logo/></div><div className="chat-content"><div className="chat-caption">SoporteTIC AI</div><div className="chat-bubble typing"><span /><span /><span /><span className="sr-only">Preparando respuesta</span></div></div></div>}
        </div>}
        <div ref={bottom} />
      </div>{incident&&<aside className="incident-panel" aria-label="Seguimiento de incidencia"><h2>Seguimiento del caso</h2><p className="incident-status">{STATUS[incident.status]??incident.status}</p><dl><dt>Categoría</dt><dd>{categoryLabel(incident.category, "Por determinar")}</dd><dt>Resumen</dt><dd>{incident.summary}</dd></dl>{incident.reportedFacts.length>0&&<><h3>Información reportada</h3><ul>{incident.reportedFacts.map((f,i)=><li key={i}>{f}</li>)}</ul></>}{incident.recommendedSteps.length>0&&<><h3>Comprobación sugerida</h3>{incident.recommendedSteps.map(s=><p key={s.instruction}>{s.instruction}</p>)}<p className="muted">Pendiente de confirmación del usuario.</p>{!busy&&<div className="workspace-actions"><button onClick={()=>void send("Ya funciona")}>Ya funciona</button><button onClick={()=>void send("Sigue igual")}>Sigue igual</button></div>}</>}{incident.status==="AWAITING_USER_FEEDBACK"&&!incident.recommendedSteps.length&&!busy&&<div className="workspace-actions"><button type="button" onClick={()=>void send("Ya funciona")}>Ya funciona</button><button type="button" onClick={()=>void send("Sigue igual")}>Sigue igual</button></div>}{incident.status==="SECURITY_ALERT"&&!busy&&<div className="workspace-actions"><p className="muted">La alerta requiere atención humana. Puedes iniciar otra consulta sin declarar resuelto este incidente.</p><button type="button" onClick={newConversation}>Iniciar otra consulta segura</button></div>}{incident.escalationReason&&<><h3>Escalamiento</h3><p>{incident.escalationReason}</p></>}<button className="secondary-action" type="button" onClick={()=>void copyReport(["SoporteTIC AI · Resumen educativo",STATUS[incident.status]??incident.status,categoryLabel(incident.category),incident.summary,...incident.reportedFacts.map(f=>"Reportado: "+f),incident.escalationReason??""].filter(Boolean).join("\n"))}>Copiar resumen</button><span role="status" className="muted">{copied}</span></aside>}</div>
      <div className="composer-area">
        {error && <div className="error-banner" role="alert"><AlertCircle size={17} /><span>{error}</span><button type="button" aria-label="Ocultar error" onClick={() => setError("")}><X size={15} /></button></div>}
        {busy&&<button className="secondary-action" type="button" onClick={()=>{newConversation();setError("Consulta cancelada. Se inició una nueva sesión.");}}>Cancelar consulta</button>}
        <form className="composer" onSubmit={handleSubmit}>
          <label htmlFor="composer" className="sr-only">Describe tu incidencia</label>
          <textarea id="composer" rows={2} value={draft} onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKey} maxLength={1200} placeholder="Escribe aquí tu consulta o describe el problema..." disabled={busy} />
          <button className="send-button" type="submit" disabled={busy || !draft.trim() || !activeProvider?.configured} aria-label="Enviar consulta"><Send size={20} /></button>
        </form>
        <div className="composer-footer"><span><Activity size={13} /> Orientación educativa · No genera tickets</span><span>{draft.length}/1200</span></div>
      </div></>}
    </main>
  </div>;
}
