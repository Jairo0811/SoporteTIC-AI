import { ARTICLES, categoryFor, isSecurityIncident, containsSharedSecret } from "./knowledge.mjs";
import { SYSTEM_PROMPT } from "./prompt.mjs";

export const MAX_MESSAGE_LENGTH = 1200;
export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validate(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new RequestError(400, "Envía un objeto JSON válido.");
  }
  const { message, history = [] } = payload;
  if (typeof message !== "string" || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
    throw new RequestError(400, "La consulta debe tener entre 1 y 1200 caracteres.");
  }
  if (!Array.isArray(history) || history.length > 8 || history.some(
    (item) => !item || !["user", "assistant"].includes(item.role) ||
      typeof item.content !== "string" || item.content.length > MAX_MESSAGE_LENGTH
  )) {
    throw new RequestError(400, "El historial de conversación no es válido.");
  }
  return { message: message.trim(), history };
}

export function demoAnswer(message, category) {
  if (!category) {
    return "Puedo orientarte sobre conectividad, impresoras, inicio de sesión, correo o aplicaciones.\n\n¿Qué servicio presenta el problema y qué mensaje de error aparece? Evita compartir contraseñas o datos confidenciales.";
  }
  return "Entiendo que tienes una incidencia relacionada con " + category.title.toLowerCase() + ".\n\n" +
    category.steps.map((step, i) => String(i + 1) + ". " + step).join("\n") +
    "\n\n**Cuándo escalar:** " + category.escalation +
    "\n\nEsta es una guía educativa de demostración; los procedimientos oficiales de tu institución tienen prioridad.";
}

function textFromResponse(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) return data.output_text.trim();
  const chunks = (data.output || []).flatMap((item) =>
    item.type === "message" ? (item.content || []).filter((part) =>
      part.type === "output_text" && typeof part.text === "string").map((part) => part.text) : []
  );
  return chunks.join("\n").trim();
}

export async function handleChat(payload, { apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || "gpt-4.1-mini", fetchFn = fetch } = {}) {
  const { message, history } = validate(payload);
  const category = categoryFor(message);
  if (containsSharedSecret(message) || history.some((item) => containsSharedSecret(item.content))) {
    return { mode: "protected", category: category?.id || null, reply: "Parece que compartiste una credencial o un código de acceso. No lo incluyas en el chat. Si es una credencial real, sigue el procedimiento institucional para cambiarla o revocarla y comunícalo por el canal autorizado." };
  }
  if (isSecurityIncident(message)) {
    return { mode: "protected", category: category?.id || null, reply: "Este caso podría comprometer la seguridad. Evita abrir enlaces o archivos sospechosos y comunícate con el equipo de seguridad o soporte por un canal institucional autorizado. No compartas claves, códigos ni evidencias confidenciales en este chat." };
  }
  if (!apiKey) {
    return { mode: "demo", category: category?.id || null, reply: demoAnswer(message, category) };
  }
  const guide = category ? [category] : ARTICLES;
  const instructions = SYSTEM_PROMPT + "\n\nGUÍAS EDUCATIVAS:\n" +
    JSON.stringify(guide.map(({ id, title, steps, escalation }) => ({ id, title, steps, escalation })));
  let response;
  try {
    response = await fetchFn("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        instructions,
        input: [
          ...history.map((item) => ({ role: item.role, content: item.content })),
          { role: "user", content: message }
        ],
        store: false,
        max_output_tokens: 550
      }),
      signal: AbortSignal.timeout(22000)
    });
  } catch {
    throw new RequestError(502, "No fue posible conectar con el servicio de IA. Intenta de nuevo.");
  }
  if (!response.ok) {
    throw new RequestError(502, "El proveedor de IA no pudo responder. Revisa la configuración del servidor.");
  }
  let data;
  try { data = await response.json(); } catch {
    throw new RequestError(502, "El proveedor devolvió una respuesta inválida.");
  }
  const reply = textFromResponse(data);
  if (!reply) {
    throw new RequestError(502, "El modelo no produjo una respuesta de texto.");
  }
  return { mode: "ai", category: category?.id || null, reply };
}
