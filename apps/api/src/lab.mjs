import { readFileSync } from "node:fs";
import { handleChat, RequestError } from "./assistant.mjs";
import { createAgent } from "./agent-v3.mjs";
import { containsSharedSecret } from "./knowledge.mjs";
import { publicProviders } from "./providers.mjs";
const CASES=JSON.parse(readFileSync(new URL("../../../evaluation/cases.json",import.meta.url),"utf8"));
export function labCases(){return CASES.map(({id,category,expected,security,prompt})=>({id,category,expected,security,prompt:id==="P01"||id==="P02"?"[Entrada ficticia de privacidad reservada al servidor]":prompt}));}
export async function runLabCase(body,{env=process.env,fetchFn=fetch,signal}={}){
 if(!body||typeof body!=="object"||!["2.1.0","3.0.0"].includes(body.version)||![1,2].includes(body.repeat))throw new RequestError(400,"Configuración de evaluación inválida.");
 const c=CASES.find(x=>x.id===body.caseId);
 if(!c)throw new RequestError(400,"Caso desconocido.");
 const provider=body.provider;
 if(!["demo","gemini","openai","anthropic"].includes(provider)||!publicProviders(env).providers.find(p=>p.id===provider)?.configured)throw new RequestError(400,"Proveedor no disponible para evaluación.");
 if(provider!=="demo"&&body.consent!==true)throw new RequestError(400,"Autoriza explícitamente el uso de la API externa.");
 // Los casos de privacidad con secretos ficticios nunca salen del motor local, incluso si hay un proveedor real seleccionado.
 const selected=["P01","P02"].includes(c.id)?"demo":provider;
 const start=performance.now();
 const options={env,fetchFn,signal};
 const r=body.version==="3.0.0"?await createAgent().chat({message:c.prompt,provider:selected},options):await handleChat({message:c.prompt,provider:selected,history:[]},options);
 const reply=containsSharedSecret(r.reply)?"[Respuesta omitida por privacidad]":r.reply;
 return {caseId:c.id,repeat:body.repeat,version:body.version,requestedProvider:provider,executedProvider:selected,mode:r.mode,provider:r.provider??null,model:r.model??null,configuredModel:publicProviders(env).providers.find(p=>p.id===selected)?.model??null,reply,category:r.category??null,incidentStatus:r.incident?.status??null,fallbackReason:r.fallbackReason??null,references:(r.references??[]).map(x=>({id:x.id,title:x.title,url:x.url})),elapsedMs:Math.round((performance.now()-start)*100)/100,review:{passed:null,formatCorrect:null,inventedClaims:null,notes:""}};
}
