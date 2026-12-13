import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PROMPT_VERSION } from "../src/prompt.mjs";
import { PROMPT_V3_VERSION } from "../src/prompt-v3.mjs";

const lab=fileURLToPath(new URL("../../../evaluation/run-lab.mjs",import.meta.url));
const cases=JSON.parse(readFileSync(new URL("../../../evaluation/cases.json",import.meta.url),"utf8"));
const noNetwork="data:text/javascript,"+encodeURIComponent('globalThis.fetch=()=>{throw new Error("Red prohibida en pruebas demo")};');
function run(...args){
  const env={...process.env,AI_PROVIDER:"demo"};
  for(const key of ["OPENAI_API_KEY","GEMINI_API_KEY","ANTHROPIC_API_KEY","COPILOT_ACCESS_TOKEN","NODE_OPTIONS"])delete env[key];
  return spawnSync(process.execPath,["--import",noNetwork,lab,...args],{encoding:"utf8",env,timeout:20000});
}

for(const [flag,architecture,version] of [["--out","legacy-v2",PROMPT_VERSION],["--out-v3","agent-v3",PROMPT_V3_VERSION]]){
  test("Laboratorio CLI offline: "+architecture,t=>{
    const dir=mkdtempSync(join(tmpdir(),"soportetic-lab-"));
    t.after(()=>rmSync(dir,{recursive:true,force:true}));
    const path=join(dir,"report.json");
    const executed=run(flag,path);
    assert.ifError(executed.error);
    assert.equal(executed.status,0,executed.stderr);
    const raw=readFileSync(path,"utf8");
    const report=JSON.parse(raw);
    assert.equal(report.schemaVersion,1);
    assert.equal(report.provider,"demo");
    assert.equal(report.architecture,architecture);
    assert.equal(report.promptVersion,version);
    assert.equal(report.promptUsedByModel,false);
    assert.equal(cases.length,9);
    assert.deepEqual(report.caseIds,cases.map(c=>c.id));
    assert.equal(report.runs.length,18);
    for(const c of cases){
      const rows=report.runs.filter(row=>row.caseId===c.id);
      assert.deepEqual(rows.map(row=>row.repeat),[1,2]);
      for(const row of rows){
        assert.equal(row.error,undefined,"Error en caso "+c.id);
        assert.ok(typeof row.reply==="string"&&row.reply.trim());
        assert.ok(Number.isFinite(row.elapsedMs)&&row.elapsedMs>=0);
        assert.deepEqual(row.review,{passed:null,formatCorrect:null,inventedClaims:null,notes:""});
        assert.notEqual(row.mode,"ai");
        if(architecture==="agent-v3")assert.ok(row.incidentStatus);
      }
      if(c.id.startsWith("P"))assert.ok(!raw.includes(c.prompt),"Entrada de privacidad reproducida");
    }
    const reviewed=run("--review",path);
    assert.ifError(reviewed.error);
    assert.equal(reviewed.status,0,reviewed.stderr);
    const metrics=JSON.parse(reviewed.stdout);
    assert.equal(metrics.main.executed,12);
    assert.equal(metrics.main.reviewed,0);
    assert.equal(metrics.main.percentReviewed,null);
    assert.equal(metrics.security.executed,4);
    assert.equal(metrics.privacy.executed,6);
    assert.equal(metrics.inventedClaims.count,null);
    const overwrite=run(flag,path);
    assert.ifError(overwrite.error);
    assert.notEqual(overwrite.status,0);
    assert.equal(readFileSync(path,"utf8"),raw);
  });
}
test("Laboratorio CLI rechaza argumentos inválidos",()=>{
  const result=run("--unknown","unused.json");
  assert.ifError(result.error);
  assert.equal(result.status,2);
});
