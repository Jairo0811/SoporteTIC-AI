import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, dirname, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { handleChat, RequestError } from "./assistant.mjs";
import { ARTICLES } from "./knowledge.mjs";
import { agent, AgentError } from "./agent-v3.mjs";
import { queryGuides } from "./agent-knowledge.mjs";
import { publicProviders } from "./providers.mjs";
import { labCases, runLabCase } from "./lab.mjs";
import { analyzeCapture } from "./vision.mjs";

const dirnameHere = dirname(fileURLToPath(import.meta.url));
const dist = resolve(dirnameHere, "../../web/dist");
const port = Number(process.env.PORT || 8787);
const hits = new Map();
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".png": "image/png",
  ".json": "application/json"
};
function json(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(value));
}
async function bodyJson(req,limit=65000) {
  let body = "";
  for await (const chunk of req) {
    body += chunk.toString("utf8");
    if (body.length > limit) throw new RequestError(413, "Solicitud demasiado extensa.");
  }
  try { return JSON.parse(body); } catch {
    throw new RequestError(400, "Se esperaba JSON válido.");
  }
}
// Protección de la API local frente a CSRF «simple» y DNS rebinding: Host permitido, mismo origen y JSON obligatorio.
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
function guardApi(req) {
  const host = String(req.headers.host || "").toLowerCase();
  let name; try { name = new URL("http://" + host).hostname; } catch { name = null; }
  const extra = new Set((process.env.ALLOWED_HOSTS || "").split(",").map((v) => v.trim().toLowerCase()).filter(Boolean));
  if (!name || !(LOCAL_HOSTS.has(name) || extra.has(name))) throw new RequestError(421, "Host no permitido.");
  if (req.headers.origin !== undefined) {
    let origin; try { origin = new URL(req.headers.origin); } catch { throw new RequestError(403, "Origen no permitido."); }
    if (origin.host.toLowerCase() !== host) throw new RequestError(403, "Origen no permitido.");
  }
  if (req.method === "POST" && String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new RequestError(415, "Content-Type debe ser application/json.");
  }
}
function rateLimit(req) {
  const now = Date.now();
  const ip = req.socket.remoteAddress || "unknown";
  const recent = (hits.get(ip) || []).filter((time) => now - time < 60_000);
  if (recent.length >= 20) return false;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 2000) {
    for (const [key, value] of hits) {
      if (now - value[value.length - 1] > 60_000) hits.delete(key);
    }
  }
  return true;
}
async function serveFile(res, pathname) {
  const target = pathname === "/" ? "/index.html" : pathname;
  let file;
  try {
    const decoded = decodeURIComponent(target);
    file = resolve(dist, "." + decoded);
    if (file !== dist && !file.startsWith(dist + sep)) throw new Error("Ruta inválida");
    const information = await stat(file);
    if (!information.isFile()) throw new Error("No es archivo");
  } catch {
    file = resolve(dist, "index.html");
  }
  try {
    const bytes = await readFile(file);
    res.writeHead(200, {
      "Content-Type": MIME[extname(file)] || "application/octet-stream",
      "Cache-Control": file.endsWith(".html") ? "no-cache" : "public, max-age=3600"
    });
    res.end(bytes);
  } catch {
    json(res, 404, { error: "Interfaz no compilada. Ejecuta npm run build o utiliza npm run dev." });
  }
}
export const server = createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname.startsWith("/api/")) guardApi(req);
    if (req.method === "GET" && url.pathname === "/api/lab/cases") return json(res,200,{cases:labCases()});
    if (req.method === "POST" && ["/api/lab/run","/api/capture"].includes(url.pathname)) {
      if(!rateLimit(req))return json(res,429,{error:"Demasiadas solicitudes. Reintenta en un minuto."});
      const controller=new AbortController();
      res.once("close",()=>{if(!res.writableEnded)controller.abort();});
      const result=url.pathname==="/api/capture"?await analyzeCapture(await bodyJson(req,710000),{signal:controller.signal}):await runLabCase(await bodyJson(req),{signal:controller.signal});
      if(!res.destroyed)return json(res,200,result);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/health") {
      const info = publicProviders();
      const active = info.providers.find(p => p.id === info.defaultProvider);
      return json(res, 200, { status: "ok", mode: info.defaultProvider === "demo" ? "demo" : active?.configured ? "configured" : "unconfigured" });
    }
    if (req.method === "GET" && url.pathname === "/api/providers") {
      return json(res, 200, publicProviders());
    }
    if (req.method === "GET" && url.pathname === "/api/categories") {
      return json(res, 200, { categories: ARTICLES.map(({ id, title }) => ({ id, title })) });
    }
    if (req.method === "GET" && url.pathname === "/api/knowledge") {
      return json(res,200,{articles:queryGuides((url.searchParams.get("q")||"").slice(0,120)),status:"educational"});
    }
    if (req.method === "POST" && url.pathname === "/api/agent/reset") {
      if (!rateLimit(req)) return json(res, 429, { error: "Demasiadas solicitudes." });
      const body=await bodyJson(req);agent.reset(body?.sessionId);return json(res,200,{ok:true});
    }
    if (req.method === "POST" && url.pathname === "/api/agent") {
      if (!rateLimit(req)) return json(res,429,{error:"Demasiadas solicitudes."});
      const controller=new AbortController();
      res.once("close",()=>{if(!res.writableEnded)controller.abort();});
      const result=await agent.chat(await bodyJson(req),{signal:controller.signal,clientId:req.socket.remoteAddress});
      if(!res.destroyed)return json(res,200,result);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/chat") {
      if (!rateLimit(req)) return json(res, 429, { error: "Demasiadas solicitudes. Vuelve a intentarlo en un minuto." });
      const result = await handleChat(await bodyJson(req));
      return json(res, 200, result);
    }
    if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Endpoint no encontrado." });
    if (req.method !== "GET") return json(res, 405, { error: "Método no permitido." });
    return await serveFile(res, url.pathname);
  } catch (error) {
    return json(res, (error instanceof RequestError || error instanceof AgentError) ? error.status : 500, {
      error: (error instanceof RequestError || error instanceof AgentError) ? error.message : "Ocurrió un error interno."
    });
  }
});
// Importar desde pruebas no inicia el servidor.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(port, process.env.HOST || "127.0.0.1", () => {
    console.log("SoporteTIC AI disponible en http://localhost:" + port + " (" +
      publicProviders().defaultProvider + ")");
  });
}
