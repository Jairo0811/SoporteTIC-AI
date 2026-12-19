import test from "node:test";
import assert from "node:assert/strict";
import { createAgent } from "../src/agent-v3.mjs";
import { demoRequest } from "../../web/src/publicDemo.mjs";
const opts={env:{AI_PROVIDER:"demo"},fetchFn:()=>assert.fail("No debe llamar a la red")};
test("La cortesía después del cierre conserva el estado y los hechos",async()=>{
 const a=createAgent();let r=await a.chat({message:"Mi impresora no imprime"},opts);
 r=await a.chat({message:"Ya funciona",sessionId:r.sessionId},opts);
 const facts=r.incident.reportedFacts;
 r=await a.chat({message:"Muchas gracias por tu ayuda",sessionId:r.sessionId},opts);
 assert.equal(r.incident.status,"RESOLVED_BY_USER");assert.deepEqual(r.incident.reportedFacts,facts);
});
test("Impresora encendida: no pide confirmar encendido otra vez",async()=>{
 const a=createAgent(),r=await a.chat({message:"Uso Windows 11. La impresora de oficina está encendida, aparece como sin conexión y otros compañeros sí pueden imprimir."},opts);
 assert.match(r.incident.recommendedSteps[0].instruction,/alertas/);
 assert.doesNotMatch(r.incident.recommendedSteps[0].instruction,/encendido/);
});
test("Mac: no se ofrece una guía específica de Windows",async()=>{
 const a=createAgent(),r=await a.chat({message:"Uso Mac. Mi impresora aparece sin conexión."},opts);
 assert.equal(r.category,"impresion");assert.doesNotMatch(r.reply,/Windows/i);assert.equal(r.references.length,0);
});
const post=(path,body)=>demoRequest(path,{method:"POST",body:JSON.stringify(body)});
test("Demo pública no ofrece proveedores externos ni análisis de captura",async()=>{
 const data=await (await demoRequest("/api/providers")).json();
 assert.deepEqual(data.providers.map(x=>x.id),["demo"]);
 for(const path of ["/api/agent","/api/chat","/api/lab/run"]){assert.equal((await post(path,{provider:"gemini"})).status,403);}
 assert.equal((await post("/api/capture",{})).status,403);
});
test("Demo pública recorre conversación y reinicia sesión",async()=>{
 let r=await (await post("/api/agent",{message:"Mi impresora no imprime"})).json();
 assert.equal(r.incident.status,"AWAITING_USER_FEEDBACK");
 r=await (await post("/api/agent",{message:"Ya funciona",sessionId:r.sessionId})).json();
 assert.equal(r.incident.status,"RESOLVED_BY_USER");
 assert.equal((await post("/api/agent/reset",{sessionId:r.sessionId})).status,200);
 assert.equal((await post("/api/agent",{message:"Gracias",sessionId:r.sessionId})).status,410);
});
test("Demo pública ejecuta los 9 casos en dos versiones sin calificación automática",async()=>{
 const {cases}=await (await demoRequest("/api/lab/cases")).json();
 assert.equal(cases.length,9);
 for(const c of cases)for(const version of ["2.1.0","3.0.0"])for(const repeat of [1,2]){
  const res=await post("/api/lab/run",{caseId:c.id,repeat,version,provider:"demo"});
  assert.equal(res.status,200);
  const r=await res.json();assert.equal(r.review.passed,null);assert.equal(r.model,null);
 }
});
