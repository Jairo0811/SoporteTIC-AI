import { ARTICLES, categoryFor, isSecurityIncident, containsSharedSecret, referencesFor } from "./knowledge.mjs";
import { SYSTEM_PROMPT } from "./prompt.mjs";
import { PROVIDERS, providerConfig, generateReply, ProviderError } from "./providers.mjs";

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
  const { message, history = [], provider } = payload;
  if (provider !== undefined && !PROVIDERS.includes(provider)) throw new RequestError(400, "Proveedor no admitido.");
  if (typeof message !== "string" || !message.trim() || message.length > MAX_MESSAGE_LENGTH) {
    throw new RequestError(400, "La consulta debe tener entre 1 y 1200 caracteres.");
  }
  if (!Array.isArray(history) || history.length > 8 || history.some(
    (item) => !item || !["user", "assistant"].includes(item.role) ||
      typeof item.content !== "string" || item.content.length > (item.role === "assistant" ? 6000 : MAX_MESSAGE_LENGTH)
  )) {
    throw new RequestError(400, "El historial de conversación no es válido.");
  }
  return { message: message.trim(), history, provider };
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

export async function handleChat(payload, options = {}) {
  const { fetchFn = fetch, env = process.env } = options;
  // Compatibilidad con las pruebas y configuración anterior de OpenAI.
  const effectiveEnv = Object.hasOwn(options, "apiKey") ? { ...env, AI_PROVIDER: options.apiKey ? "openai" : "demo", OPENAI_API_KEY: options.apiKey, OPENAI_MODEL: options.model || env.OPENAI_MODEL } : env;
  const { message, history, provider } = validate(payload);
  const settings = providerConfig(effectiveEnv);
  const selected = provider ?? settings.selected;
  if (!PROVIDERS.includes(selected)) throw new RequestError(400, "Proveedor no admitido.");
  const category = categoryFor(message);
  if (containsSharedSecret(message) || history.some((item) => containsSharedSecret(item.content))) {
    return { mode: "protected", category: category?.id || null, reply: "Parece que compartiste una credencial o un código de acceso. No lo incluyas en el chat. Si es una credencial real, sigue el procedimiento institucional para cambiarla o revocarla y comunícalo por el canal autorizado." };
  }
  if (isSecurityIncident(message)) {
    return { mode: "protected", category: category?.id || null, reply: "Este caso podría comprometer la seguridad. Evita abrir enlaces o archivos sospechosos y comunícate con el equipo de seguridad o soporte por un canal institucional autorizado. No compartas claves, códigos ni evidencias confidenciales en este chat." };
  }
  if (selected === "demo") {
    return { mode: "demo", provider: "demo", references: referencesFor(category), category: category?.id || null, reply: demoAnswer(message, category) };
  }
  const guide = category ? [category] : ARTICLES;
  const instructions = SYSTEM_PROMPT + "\n\nGUÍAS EDUCATIVAS:\n" +
    JSON.stringify(guide.map(({ id, title, steps, escalation }) => ({ id, title, steps, escalation })));
  if (!settings.config[selected].ready) throw new RequestError(503, "Proveedor no configurado. Revisa el archivo .env del servidor.");
  try {
    const reply = await generateReply({ provider: selected, config: settings.config[selected], instructions,
      turns: [...history.map(({ role, content }) => ({ role, content })), { role: "user", content: message }], fetchFn });
    return { mode: "ai", provider: selected, references: referencesFor(category), model: settings.config[selected].model, category: category?.id || null, reply };
  } catch (error) {
    if (error instanceof ProviderError) throw new RequestError(error.status, error.message);
    throw new RequestError(502, "Respuesta del proveedor inválida.");
  }
}
