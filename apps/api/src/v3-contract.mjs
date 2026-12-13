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
