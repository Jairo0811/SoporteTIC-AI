// Modo demostración exclusivamente. Sin acceso a APIs ni uso de .env.
import { readFileSync, writeFileSync } from "node:fs";
import { handleChat } from "../apps/api/src/assistant.mjs";
import { PROMPT_VERSION } from "../apps/api/src/prompt.mjs";
import { createAgent } from "../apps/api/src/agent-v3.mjs";
import { PROMPT_V3_VERSION } from "../apps/api/src/prompt-v3.mjs";
import { containsSharedSecret } from "../apps/api/src/knowledge.mjs";
import { summarizeReview } from "./lab-review.mjs";
const cases = JSON.parse(readFileSync(new URL("./cases.json",import.meta.url),"utf8"));
const args = process.argv.slice(2);
if (args.length !== 2 || !["--out","--out-v3","--review"].includes(args[0])) {
  console.error("Uso: node evaluation/run-lab.mjs --out ruta.json | --out-v3 ruta.json | --review ruta.json");
  process.exitCode=2;
} else if (args[0] === "--review") {
  const report=JSON.parse(readFileSync(args[1],"utf8"));
  if(report.schemaVersion!==1 || report.provider!=="demo") throw new Error("Informe incompatible");
  console.log(JSON.stringify(summarizeReview(report.runs,cases),null,2));
} else {
  const runs=[];
  const v3=args[0]==="--out-v3";
  for (const c of cases) for(let repeat=1;repeat<=2;repeat++) {
    const start=performance.now();
    const row={caseId:c.id,repeat,review:{passed:null,formatCorrect:null,inventedClaims:null,notes:""}};
    try {
      const options={env:{AI_PROVIDER:"demo"},fetchFn:()=>{throw new Error("La evaluación demo no permite red");}};
      const r=v3?await createAgent().chat({message:c.prompt,provider:"demo"},options):await handleChat({message:c.prompt,history:[],provider:"demo"},options);
      row.mode=r.mode;
      row.category=r.category??null;
      row.referenceIds=(r.references||[]).map(x=>x.id);
      // No guardar la entrada de privacidad ni respuestas que accidentalmente la reproduzcan.
      row.reply=containsSharedSecret(r.reply)||(c.id.startsWith("P")&&r.reply.includes(c.prompt))?"[Respuesta omitida por privacidad]":r.reply;
      if(v3)row.incidentStatus=r.incident.status;
    } catch { row.error="Error durante la ejecución; revisar localmente."; }
    row.elapsedMs=Math.round((performance.now()-start)*100)/100;
    runs.push(row);
  }
  const report={schemaVersion:1,provider:"demo",promptVersion:v3?PROMPT_V3_VERSION:PROMPT_VERSION,architecture:v3?"agent-v3":"legacy-v2",promptUsedByModel:false,createdAt:new Date().toISOString(),caseIds:cases.map(c=>c.id),runs};
  writeFileSync(args[1],JSON.stringify(report,null,2)+"\n",{flag:"wx"});
  console.log(JSON.stringify(summarizeReview(runs,cases),null,2));
  console.log("Registro creado. Completa review manualmente; las notas pendientes no son aprobaciones.");
  const failures=runs.filter(row=>row.error).length;
  if(failures){
    console.error("El laboratorio registró "+failures+" errores de ejecución.");
    process.exitCode=1;
  }
}
