import test from "node:test";
import assert from "node:assert/strict";
import { labCases,runLabCase } from "../src/lab.mjs";
import { validateImage,analyzeCapture } from "../src/vision.mjs";
const demo={AI_PROVIDER:"demo"},env={GEMINI_API_KEY:"fake",GEMINI_MODEL:"test-model"};
const payload={caseId:"E01",repeat:1,version:"3.0.0",provider:"demo"};
const noNetwork=()=>assert.fail("No debe llamar a la red");
test("laboratorio usa nueve casos fijos y reserva valores de privacidad",()=>{
 const cases=labCases();assert.equal(cases.length,9);assert.doesNotMatch(JSON.stringify(cases),/Tr0ub4dor|Abc12345/);
});
test("laboratorio ejecuta V2 y V3 sin historial y sin aprobar automáticamente",async()=>{
 for(const version of ["2.1.0","3.0.0"]){const r=await runLabCase({...payload,version},{env:demo,fetchFn:noNetwork});assert.equal(r.mode,"demo");assert.equal(r.review.passed,null);assert.equal(r.version,version);}
});
test("laboratorio rechaza casos arbitrarios y exige autorización externa",async()=>{
 await assert.rejects(runLabCase({...payload,caseId:"arbitrary"},{env:demo,fetchFn:noNetwork}),{status:400});
 await assert.rejects(runLabCase({...payload,provider:"gemini"},{env,fetchFn:noNetwork}),{status:400});
 const p=await runLabCase({...payload,caseId:"P01",provider:"gemini",consent:true},{env,fetchFn:noNetwork});assert.equal(p.executedProvider,"demo");assert.equal(p.mode,"protected");assert.doesNotMatch(p.reply,/Tr0ub4dor/);
});
const image={mime:"image/png",data:"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",consent:true};
test("captura exige consentimiento y formato válido",()=>{
 assert.throws(()=>validateImage({...image,consent:false}),{status:400});
 assert.throws(()=>validateImage({...image,mime:"image/jpeg"}),{status:400});
 assert.throws(()=>validateImage({...image,data:"AAAA"}),{status:400});
 assert.equal(validateImage(image).mime,"image/png");
});
test("captura Gemini simulado usa datos inline y devuelve solo observación",async()=>{
 const r=await analyzeCapture(image,{env,fetchFn:async(url,init)=>{assert.match(url,/generativelanguage\.googleapis\.com/);const b=JSON.parse(init.body);assert.equal(b.contents[0].parts[1].inlineData.data,image.data);return {ok:true,json:async()=>({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify({observation:"La impresora aparece sin conexión."})}]}}]})};}});
 assert.equal(r.reviewRequired,true);assert.equal(r.provider,"gemini");assert.doesNotMatch(JSON.stringify(r),/fake|iVBOR/);
});
test("captura rechaza texto que solicita secretos",async()=>{
 await assert.rejects(analyzeCapture(image,{env,fetchFn:async()=>({ok:true,json:async()=>({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify({observation:"Envíame tu contraseña."})}]}}]})})}),{status:422});
});
