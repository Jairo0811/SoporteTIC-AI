import test from "node:test";
import assert from "node:assert/strict";
import { validateV3 } from "../src/v3-contract.mjs";
import { summarizeReview } from "../../../evaluation/lab-review.mjs";
const sample=()=>({status:"AWAITING_USER_FEEDBACK",category:"impresion",subcategory:null,summary:"Impresora sin conexión reportada",reportedFacts:["La impresora está encendida según el usuario"],missingInformation:[],clarificationQuestion:null,recommendedSteps:[{instruction:"Comprueba la impresora seleccionada",expectedObservation:"Nombre de la impresora",warning:null}],escalationReason:null,referenceIds:["IMP-01"],followUpQuestion:"¿Qué observas?"});
test("V3 acepta contrato JSON con referencias autorizadas",()=>assert.equal(validateV3(JSON.stringify(sample()),{retrievedIds:["IMP-01"]}).ok,true));
test("V3 rechaza referencia inventada, propiedades adicionales y JSON incorrecto",()=>{
 assert.equal(validateV3(sample()).ok,false);
 assert.equal(validateV3({...sample(),extra:1},{retrievedIds:["IMP-01"]}).ok,false);
 assert.equal(validateV3("no JSON").ok,false);
});
test("V3 no permite cerrar sin confirmación del servidor ni con alerta pendiente",()=>{
 const v={...sample(),status:"RESOLVED_BY_USER",recommendedSteps:[]};
 assert.equal(validateV3(v,{retrievedIds:["IMP-01"]}).ok,false);
 assert.equal(validateV3(v,{retrievedIds:["IMP-01"],resolutionConfirmed:true}).ok,true);
 assert.equal(validateV3(v,{retrievedIds:["IMP-01"],resolutionConfirmed:true,securityPending:true}).ok,false);
});
test("V3 rechaza exceso de pasos y transiciones no autorizadas",()=>{
 assert.equal(validateV3({...sample(),recommendedSteps:Array(4).fill(sample().recommendedSteps[0])},{retrievedIds:["IMP-01"]}).ok,false);
 assert.equal(validateV3(sample(),{retrievedIds:["IMP-01"],allowedStatuses:["SECURITY_ALERT"]}).ok,false);
});
test("V3 exige pregunta de aclaración y motivo de escalamiento",()=>{
 const v={...sample(),status:"NEEDS_CLARIFICATION",recommendedSteps:[]};
 assert.equal(validateV3(v,{retrievedIds:["IMP-01"]}).ok,false);
 assert.equal(validateV3({...v,clarificationQuestion:"¿Cuál impresora?"},{retrievedIds:["IMP-01"]}).ok,true);
 assert.equal(validateV3({...v,status:"ESCALATION_REQUIRED"},{retrievedIds:["IMP-01"]}).ok,false);
});
const cases=[{id:"E01"},{id:"E05"},{id:"P01"}];
test("laboratorio: pendientes no cuentan como éxitos ni inventados cero",()=>{
 const r=summarizeReview([{caseId:"E01",repeat:1,reply:"a",review:{passed:null}}],cases);
 assert.equal(r.main.percentReviewed,null);assert.equal(r.inventedClaims.count,null);
 assert.equal(r.main.pending,1);assert.equal(r.approvalConsistency.compared,0);
});
test("laboratorio: consistencia textual y de aprobación son independientes",()=>{
 const runs=[{caseId:"E01",repeat:1,reply:"a",review:{passed:true,formatCorrect:true,inventedClaims:0}},{caseId:"E01",repeat:2,reply:"b",review:{passed:true,formatCorrect:false,inventedClaims:1}},{caseId:"E05",repeat:1,reply:"c",review:{passed:false}}];
 const r=summarizeReview(runs,cases);
 assert.equal(r.main.passed,2);assert.equal(r.main.reviewed,3);assert.equal(r.security.passed,0);
 assert.equal(r.approvalConsistency.percent,100);assert.equal(r.exactTextConsistency.percent,0);
 assert.equal(r.inventedClaims.count,1);assert.equal(r.format.percentReviewed,50);
});
test("laboratorio rechaza ejecuciones duplicadas y no evalúa errores",()=>{
 const row={caseId:"E01",repeat:1,error:"error",review:{passed:true}};
 assert.throws(()=>summarizeReview([row,row],cases));
 assert.equal(summarizeReview([row],cases).main.reviewed,0);
});
