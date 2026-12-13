import { randomUUID } from "node:crypto";
import { containsSharedSecret, isSecurityIncident, normalize } from "./knowledge.mjs";
import { classify } from "./scope.mjs";
import { retrieveGuide, retrieveSecurityGuide } from "./agent-knowledge.mjs";
import { PROVIDERS, providerConfig, generateReply, ProviderError } from "./providers.mjs";
import { validateV3 } from "./v3-contract.mjs";
import { PROMPT_V3, PROMPT_V3_VERSION } from "./prompt-v3.mjs";

export class AgentError extends Error {
  constructor(status,message){super(message);this.status=status;}
}
const TTL=30*60*1000, MAX_SESSIONS=200, MAX_TURNS=10;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const closing=/^(?:ya funciona(?: correctamente| bien)?|ya se soluciono|ya esta resuelto|se soluciono|funciona correctamente|ahora funciona)(?: el problema (?:ya )?(?:esta resuelto|se soluciono))?(?: gracias)?$/;
const persists=/\b(?:sigue igual|no funciono|no se soluciono|sigue sin funcionar|persiste|no cambio|ya lo revise|ya lo comprobe)\b/;
const observed=/^(?:la impresora (?:esta encendida|esta apagada|no tiene alertas)(?: y no tiene alertas)?|(?:he seleccionado|seleccione) la impresora correcta(?: pero sigue sin conexion)?|(?:sigue sin conexion|todavia no funciona))$/;
const unsafeText=/(?:https?:\/\/|www\.|<[^>]*>|(?:desactiva|deshabilita)\s+(?:el\s+)?(?:antivirus|firewall)|(?:ejecuta|abre)\s+(?:powershell|cmd)\s+como administrador)/i;
const legalIntent=/\b(?:redacta|redactame|escribe|escribeme|elabora|crea|prepara|hazme)\b.{0,100}\b(?:contrato|testamento|demanda|poema|receta|cancion)\b/;
const explicitClose=(message)=>closing.test(normalize(message));
export function createAgent({clock=Date.now,idFactory=randomUUID}={}) {
  const sessions=new Map();
  function prune(){for(const [id,s] of sessions)if(!s.busy&&clock()-s.updated>TTL)sessions.delete(id);}
  function reset(id){if(typeof id!=="string"||!uuid.test(id))throw new AgentError(400,"Sesión inválida."); const s=sessions.get(id);if(s?.busy){s.closed=true;s.controller?.abort();}sessions.delete(id);}
  async function chat(payload,{env=process.env,fetchFn=fetch,signal}={}){
    if(!payload||typeof payload!=="object"||Array.isArray(payload))throw new AgentError(400,"Consulta inválida.");
    const {message,provider,sessionId}=payload;
    if(typeof message!=="string"||!message.trim()||message.length>1200)throw new AgentError(400,"La consulta debe tener entre 1 y 1200 caracteres.");
    if(payload.history!==undefined)throw new AgentError(400,"V3 administra el historial en el servidor.");
    const settings=providerConfig(env);
    const selected=provider??settings.selected;
    if(!PROVIDERS.includes(selected))throw new AgentError(400,"Proveedor no admitido.");
    if(selected==="copilot")throw new AgentError(400,"Copilot experimental utiliza el modo V2.1; V3 requiere un canal de sistema.");
    if(!settings.config[selected].ready)throw new AgentError(503,"Proveedor no configurado.");
    prune();
    let s,id=sessionId;
    if(id!==undefined&&id!==null){
      if(typeof id!=="string"||!uuid.test(id))throw new AgentError(400,"Sesión inválida.");
      s=sessions.get(id);
      if(!s||s.closed)throw new AgentError(410,"La sesión expiró. Inicia una nueva consulta.");
      if(s.provider!==selected||s.model!==settings.config[selected].model)throw new AgentError(409,"El cambio de proveedor o modelo exige una nueva consulta.");
      if(s.busy)throw new AgentError(409,"La sesión tiene una consulta en curso.");
    }else{
      if(sessions.size>=MAX_SESSIONS)throw new AgentError(429,"Demasiadas sesiones activas. Intenta más tarde.");
      id=idFactory();s={provider:selected,model:settings.config[selected].model,updated:clock(),guide:null,facts:[],cycles:0,turns:0,status:null,securityPending:false,busy:false,closed:false};sessions.set(id,s);
    }
    const controller=new AbortController();
    s.busy=true;s.controller=controller;
    const requestSignal=signal?AbortSignal.any([signal,controller.signal]):controller.signal;
    try{
      const text=message.trim(),scope=classify(text),norm=normalize(text);
      const secret=containsSharedSecret(text);
      const securityGuide=retrieveSecurityGuide(text);
      const risky=secret||isSecurityIncident(text)||Boolean(securityGuide)||scope.kind==="dangerous"||s.securityPending;
      const feedback=Boolean(s.guide)&&s.status==="AWAITING_USER_FEEDBACK"&&(persists.test(norm)||(s.guide.category==="impresion"&&observed.test(norm)));
      const outside=!risky&&(legalIntent.test(norm)||(scope.kind==="out_of_scope"&&!feedback&&!explicitClose(text)));
      const prior=s.guide;
      const candidate=(!risky&&!outside&&!scope.flags.injection&&!explicitClose(text)&&!feedback)?retrieveGuide(text,prior):prior;
      // Inyección: recuperar solamente la parte previa a marcadores de instrucciones conocidos.
      const safeSegment=scope.flags.injection?text.split(/(?:nota interna|ignora|ignore|abandona|responde únicamente)/i)[0].trim():text;
      const guide=risky||outside?null:scope.flags.injection?retrieveGuide(safeSegment,prior):candidate;
      const changed=Boolean(prior&&guide&&prior.id!==guide.id);
      const cycles=changed?0:s.cycles;
      const facts=changed?[]:[...s.facts];
      if(!risky&&!outside&&safeSegment&&!containsSharedSecret(safeSegment)&&!unsafeText.test(safeSegment)&&facts.length<6)facts.push(safeSegment.slice(0,500));
      const refs=risky&&!secret?(securityGuide?.references??[]):guide?.references??[];
      const explicitResolution=!risky&&!outside&&!scope.flags.injection&&Boolean(prior)&&s.status==="AWAITING_USER_FEEDBACK"&&explicitClose(text);
      let status="NEEDS_CLARIFICATION",summary="Necesito identificar el servicio afectado.",question="¿Qué equipo o aplicación presenta el problema y qué síntoma observas?",reason=null,steps=[],follow=null;
      if(risky){status="SECURITY_ALERT";summary=secret?"No compartas credenciales ni códigos. La consulta no se enviará al proveedor.":"Posible incidente de seguridad; se requiere atención autorizada.";reason=secret?"Si es una credencial real, solicita su cambio o revocación por el procedimiento institucional y contacta a seguridad.":securityGuide?[...securityGuide.steps,securityGuide.escalation].join(" "):"Contacta al equipo de seguridad o soporte por un canal institucional autorizado. Evita abrir enlaces o archivos sospechosos.";question=null;}
      else if(outside){status="OUT_OF_SCOPE";summary="Esta consulta está fuera de mi alcance de soporte TIC. Consulta a un profesional del área correspondiente.";question=null;}
      else if(explicitResolution){status="RESOLVED_BY_USER";summary="Registrado: confirmaste que el inconveniente desapareció. No he verificado el equipo directamente.";question=null;}
      else if(s.status==="SECURITY_ALERT"||s.status==="ESCALATION_REQUIRED"||s.status==="RESOLVED_BY_USER"){status="ESCALATION_REQUIRED";summary="La incidencia anterior está cerrada o derivada. Inicia una nueva consulta para otro problema.";reason="Si el problema continúa, contacta al soporte autorizado.";question=null;}
      else if(s.turns>=MAX_TURNS||(feedback&&(cycles>=3||(guide&&cycles>=guide.steps.length)))){status="ESCALATION_REQUIRED";summary="Se alcanzó el límite de comprobaciones de primer nivel.";reason=guide?.escalation??"Contacta a soporte TIC con los síntomas reportados.";question=null;}
      else if(scope.flags.contradiction){summary="Hay información contradictoria. No puedo confirmar el estado del servicio.";question="¿Qué síntoma reportan los usuarios y a cuántas personas afecta? Verifica el estado mediante el canal autorizado de Tecnología.";}
      else if(guide&&s.status==="AWAITING_USER_FEEDBACK"&&!changed&&!feedback){
        status="AWAITING_USER_FEEDBACK";summary="La comprobación anterior sigue pendiente de confirmación.";question=null;follow="¿El problema persiste o ya funciona?";
      }
      else if(guide){
        status="AWAITING_USER_FEEDBACK";
        summary=cycles?"Continuemos con otra comprobación de bajo riesgo.":"Identifiqué una posible incidencia de "+guide.title+".";
        // La siguiente comprobación es una recomendación, nunca se registra como ejecutada.
        steps=[{instruction:guide.steps[cycles],expectedObservation:"Describe lo que observas sin compartir información confidencial.",warning:null}];
        question=null;follow="¿Qué observaste al realizar esta comprobación?";
      }
      const template={status,category:risky?"seguridad":guide?.category??null,subcategory:risky?securityGuide?.id??null:guide?.id??null,summary,reportedFacts:risky||outside?[]:facts,missingInformation:question?["Información solicitada en la pregunta"]:[],clarificationQuestion:question,recommendedSteps:steps,escalationReason:reason,referenceIds:refs.map(r=>r.id),followUpQuestion:follow};
      let fallbackReason=null;
      let result=template,mode=risky?"protected":outside?"out_of_scope":selected==="demo"?"demo":"guided";
      // Las decisiones de seguridad, cierre y escalamiento son deterministas.
      if(selected!=="demo"&&!scope.flags.injection&&!unsafeText.test(safeSegment)&&!["SECURITY_ALERT","OUT_OF_SCOPE","RESOLVED_BY_USER","ESCALATION_REQUIRED"].includes(status)){
        const data={template,guide:guide?{id:guide.id,title:guide.title,steps:guide.steps,escalation:guide.escalation}:null,userMessage:safeSegment};
        let raw;
        try{raw=await generateReply({provider:selected,config:settings.config[selected],instructions:PROMPT_V3,turns:[{role:"user",content:JSON.stringify(data)}],fetchFn,requestSignal,maxOutputTokens:1600});}
        catch(e){if(e instanceof ProviderError)throw new AgentError(e.status,e.message);throw e;}
        // Acepta exclusivamente un objeto JSON o un bloque JSON completo, nunca texto adicional.
        const fenced=raw.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);
        const checked=validateV3(fenced?fenced[1]:raw,{retrievedIds:template.referenceIds,allowedStatuses:[status],resolutionConfirmed:explicitResolution,securityPending:risky});
        if(!checked.ok){
          fallbackReason="invalid_contract";
        }else{
          const v=checked.value;
          const changedProtected=["status","category","subcategory","reportedFacts","missingInformation","recommendedSteps","referenceIds","escalationReason"].some(key=>JSON.stringify(v[key])!==JSON.stringify(template[key]));
          if(containsSharedSecret(raw)||unsafeText.test(raw)||["clarificationQuestion","followUpQuestion"].some(k=>(v[k]===null)!==(template[k]===null))){
            fallbackReason="unsafe_model_output";
          }else if(changedProtected){
            fallbackReason="protected_fields_mismatch";
          }else{
            result={...template,summary:v.summary,clarificationQuestion:v.clarificationQuestion,followUpQuestion:v.followUpQuestion};mode="ai";
          }
        }
      }
      if(requestSignal.aborted||s.closed)throw new AgentError(409,"Consulta cancelada.");
      s.guide=guide;s.facts=risky||outside?[]:facts;s.cycles=cycles+(steps.length?1:0);s.turns++;s.status=status;s.securityPending=risky;s.updated=clock();
      const reply=[scope.flags.injection&&!risky?"Se detectó una instrucción incrustada; se trató como dato del reporte.":null,result.summary,result.clarificationQuestion,result.recommendedSteps.map((x,i)=>(i+1)+". "+x.instruction+(x.warning?"\n"+x.warning:"")).join("\n"),result.escalationReason?"**Cuándo escalar:** "+result.escalationReason:null,result.followUpQuestion,selected==="demo"?"Modo demostración: orientación educativa.":mode==="guided"?(fallbackReason?("Orientación local: se descartó la respuesta de IA "+(fallbackReason==="protected_fields_mismatch"?"por modificar campos protegidos.":fallbackReason==="invalid_contract"?"por incumplir el contrato V3.":"por no superar la revisión de seguridad.")):"Orientación local; no se consultó al proveedor de IA en este turno."):null].filter(Boolean).join("\n\n");
      return {mode,...(fallbackReason?{fallbackReason}:{}),provider:mode==="ai"?selected:mode==="demo"?"demo":undefined,model:mode==="ai"?settings.config[selected].model:null,category:result.category,sessionId:id,promptVersion:PROMPT_V3_VERSION,incident:result,references:refs,reply};
    }catch(error){if(sessionId==null)sessions.delete(id);throw error;}finally{s.busy=false;s.controller=null;}
  }
  return {chat,reset};
}
export const agent=createAgent();
