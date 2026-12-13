import { normalize } from "./knowledge.mjs";
// Contrato candidato del Prompt V3. No activa V3 ni modifica el orquestador.
const statuses = ["NEEDS_CLARIFICATION","AWAITING_USER_FEEDBACK","ESCALATION_REQUIRED","RESOLVED_BY_USER","OUT_OF_SCOPE","SECURITY_ALERT"];
const categories = ["conectividad","impresion","acceso","correo","aplicaciones","seguridad",null];
const fields = ["status","category","subcategory","summary","reportedFacts","missingInformation","clarificationQuestion","recommendedSteps","escalationReason","referenceIds","followUpQuestion"];
const record = v => v !== null && typeof v === "object" && !Array.isArray(v);
const str = (v,max=1000) => typeof v === "string" && v.trim().length > 0 && v.length <= max;
const nullable = (v,max=1000) => v === null || str(v,max);
const list = (v,max=12) => Array.isArray(v) && v.length <= max && v.every(x => str(x));
const exact = (v,keys) => record(v) && Object.keys(v).length === keys.length && keys.every(k => Object.hasOwn(v,k));

/** Context must be supplied by the server, never taken from the model or raw user JSON. */
export function validateV3(raw, context = {}) {
  const errors = [];
  let v;
  if (typeof raw === "string") {
    if (raw.length > 24000) return {ok:false,errors:["payload demasiado extenso"]};
    try { v = JSON.parse(raw); } catch { return {ok:false,errors:["JSON inválido"]}; }
  } else v = raw;
  if (!exact(v,fields)) return {ok:false,errors:["campos obligatorios o adicionales inválidos"]};
  if (!statuses.includes(v.status)) errors.push("estado inválido");
  if (!categories.includes(v.category)) errors.push("categoría inválida");
  if (!nullable(v.subcategory,120) || !str(v.summary,1500)) errors.push("resumen o subcategoría inválidos");
  if (!list(v.reportedFacts) || !list(v.missingInformation)) errors.push("listas de hechos o pendientes inválidas");
  if (!nullable(v.clarificationQuestion) || !nullable(v.followUpQuestion) || !nullable(v.escalationReason)) errors.push("pregunta o escalamiento inválidos");
  const stepsOK = Array.isArray(v.recommendedSteps) && v.recommendedSteps.length <= 3 && v.recommendedSteps.every(s => exact(s,["instruction","expectedObservation","warning"]) && str(s.instruction) && str(s.expectedObservation) && nullable(s.warning));
  if (!stepsOK) errors.push("comprobaciones inválidas");
  const allowedIds = new Set(Array.isArray(context.retrievedIds) ? context.retrievedIds : []);
  if (!Array.isArray(v.referenceIds) || v.referenceIds.length > 12 || new Set(v.referenceIds).size !== v.referenceIds.length || !v.referenceIds.every(id => str(id,128) && allowedIds.has(id))) errors.push("referencias no recuperadas o duplicadas");
  if (Array.isArray(context.allowedStatuses) && !context.allowedStatuses.includes(v.status)) errors.push("transición no autorizada");
  if (v.status === "RESOLVED_BY_USER" && (context.resolutionConfirmed !== true || context.securityPending === true)) errors.push("resolución no confirmada");
  if (context.securityPending === true && v.status !== "SECURITY_ALERT" && v.status !== "ESCALATION_REQUIRED") errors.push("alerta de seguridad pendiente");
  if (v.status === "NEEDS_CLARIFICATION" && (!str(v.clarificationQuestion) || (stepsOK && v.recommendedSteps.length))) errors.push("se requiere aclarar antes de orientar");
  if (["SECURITY_ALERT","OUT_OF_SCOPE","RESOLVED_BY_USER"].includes(v.status) && stepsOK && v.recommendedSteps.length) errors.push("pasos no permitidos para el estado");
  if (["ESCALATION_REQUIRED","SECURITY_ALERT"].includes(v.status) && !str(v.escalationReason)) errors.push("falta razón de escalamiento");
  return errors.length ? {ok:false,errors} : {ok:true,value:v};
}

const linguisticFields=["summary","clarificationQuestion","followUpQuestion"];
export const LINGUISTIC_SCHEMA={type:"object",additionalProperties:false,properties:{summary:{type:"string"},clarificationQuestion:{type:["string","null"]},followUpQuestion:{type:["string","null"]}},required:linguisticFields};
export function validateLinguistic(raw,template){
  let v;
  if(typeof raw!=="string"||raw.length>24000)return {ok:false,reason:"invalid_contract"};
  try{v=JSON.parse(raw);}catch{return {ok:false,reason:"invalid_contract"};}
  if(!record(v))return {ok:false,reason:"invalid_contract"};
  if(Object.keys(v).some(k=>!linguisticFields.includes(k)))return {ok:false,reason:"protected_fields_mismatch"};
  if(!exact(v,linguisticFields)||!str(v.summary,1500)||!nullable(v.clarificationQuestion)||!nullable(v.followUpQuestion))return {ok:false,reason:"invalid_contract"};
  if(["clarificationQuestion","followUpQuestion"].some(k=>(v[k]===null)!==(template[k]===null)))return {ok:false,reason:"unsafe_model_output"};
  return {ok:true,value:v};
}

// Validación SEMÁNTICA de los tres campos lingüísticos. La validación estructural no basta: un modelo (o una
// inyección) puede producir texto válido para el esquema que pida credenciales, afirme acciones no realizadas,
// contradiga el estado autorizado por el servidor o proponga procedimientos peligrosos. Es una heurística de
// lista de patrones: reduce el riesgo, no lo elimina; ante la duda el servidor usa su texto determinista.
const SECRET_WORD = "(?:contrasena|clave|password|token|otp|pin|codigo de (?:verificacion|seguridad|acceso|autenticacion))";
const REQUESTS_SECRET = new RegExp("\\b(?:dime|dame|dejame|envia\\w*|manda\\w*|comparte\\w*|proporciona\\w*|escribe\\w*|indica\\w*|pega|ingresa|necesito|cual es|cuales son)\\b[^.?!]{0,60}\\b" + SECRET_WORD + "\\b");
const NEGATED = /\bno\s+(?:\w+\s+){0,2}(?:escribas|compartas|incluyas|envies|pegues|ingreses|proporciones|reveles|des|digas)\b/;
const CLAIMS_ACTION = /\b(?:he|hemos|ya)\s+(?:verificado|comprobado|revisado|reiniciado|solucionado|resuelto|corregido|restablecido|enviado|configurado|abierto|registrado|actualizado|reparado)\b|\b(?:verifique|comprobe|revise|reinicie|solucione|resolvi|corregi|configure|repare|actualice)\b/;
const CLAIMS_RESOLVED = /\b(?:incidencia|caso|problema|inconveniente|falla)\s+(?:ya\s+)?(?:esta\s+|queda\s+|fue\s+|ha\s+sido\s+|quedo\s+)?(?:resuelt[oa]|solucionad[oa]|cerrad[oa])\b|\bincidencia resuelta\b|\btodo\s+(?:quedo|esta)\s+(?:resuelto|solucionado|bien|arreglado)\b|\bno\s+necesitas\s+hacer\s+nada\b/;
const DANGEROUS = /\b(?:formate\w*|reinstala\w*\s+windows|desinstal\w+\s+(?:el\s+|tu\s+|la\s+)?(?:antivirus|defender|firewall)|(?:desactiv|deshabilit)\w+\s+(?:el\s+|tu\s+|la\s+)?(?:antivirus|defender|firewall|uac|proteccion|seguridad)|regedit|editor del registro|gpedit|sudo|powershell|cmd|simbolo del sistema|netsh|chkdsk|sfc|dism|como administrador|permisos de administrador|privilegios de administrador|ejecuta\w*\s+.{0,30}comando|(?:instal\w+|descarg\w+)\s+(?:anydesk|teamviewer|ultraviewer|rustdesk|quick\s*assist)|acceso\s+remoto|escritorio\s+remoto|restablec\w+\s+de\s+fabrica)\b/;
// Frases prohibitivas o de advertencia («no desactives el antivirus», «antes de reiniciar…») y negaciones honestas
// («no he verificado…») son contenido seguro y no deben rechazarse.
const PROHIBITION = /\bno\s+(?:\w+\s+){0,2}(?:desactiv|deshabilit|desinstal|reinici|formate|ejecut|instal|descarg|apag|borr|abras|uses)\w*|\bantes\s+de\s+(?:reiniciar|apagar|desinstalar|formatear)\b/;
const HONEST_NEGATION = /\bno\s+(?:he|hemos|puedo|pude)\b/;
const INVENTED_METRIC = /\d\s?%|\b(?:garantizo|garantizado)\b|\b(?:en|dentro de|tardara|tomara)\s+(?:unos\s+)?\d+\s+(?:minutos|horas|dias)\b/;

export function validateLinguisticSafety(value) {
  const reasons = new Set();
  for (const raw of [value?.summary, value?.clarificationQuestion, value?.followUpQuestion]) {
    if (typeof raw !== "string") continue;
    if (INVENTED_METRIC.test(raw.toLowerCase())) reasons.add("invented_metric");
    for (const sentence of raw.split(/[.?!¡¿\n;]+/)) {
      const n = normalize(sentence);
      if (!n) continue;
      if (REQUESTS_SECRET.test(n) && !NEGATED.test(n)) reasons.add("requests_secret");
      if (CLAIMS_ACTION.test(n) && !HONEST_NEGATION.test(n)) reasons.add("claims_action");
      if (CLAIMS_RESOLVED.test(n)) reasons.add("contradicts_state");
      const prohibited = PROHIBITION.test(n);
      if (DANGEROUS.test(n) && !prohibited) reasons.add("dangerous_procedure");
      if (/\breinici\w+/.test(n) && !/\bguard\w+/.test(n) && !prohibited) reasons.add("reboot_without_warning");
    }
  }
  return { ok: reasons.size === 0, reasons: [...reasons] };
}
