import test from "node:test";
import assert from "node:assert/strict";
import { createServer as createHttpServer } from "node:http";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer, loadConfigFromFile } from "vite";
import { server as api } from "../src/server.mjs";

const listen = server => new Promise((resolve,reject)=>{
  server.once("error",reject);
  server.listen(0,"127.0.0.1",()=>{server.removeListener("error",reject);resolve();});
});
const close = server => new Promise(resolve=>server.close(resolve));

test("Proxy Vite conserva Host, admite mismo origen y rechaza origen externo",async t=>{
  // El archivo está en apps/web, relativo a apps/api/test.
  const actualPath=fileURLToPath(new URL("../../web/vite.config.ts",import.meta.url));
  const loaded=await loadConfigFromFile({command:"serve",mode:"development"},actualPath);
  assert.ok(loaded);
  const proxy=loaded.config.server.proxy["/api"];
  assert.equal(proxy.changeOrigin,false);
  assert.equal(proxy.target,"http://127.0.0.1:8787");
  await listen(api);
  t.after(()=>close(api));
  const vite=await createViteServer({
    configFile:false,
    root:fileURLToPath(new URL("../../web/",import.meta.url)),
    appType:"custom",
    optimizeDeps:{noDiscovery:true,include:[]},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null,proxy:{"/api":{...proxy,target:"http://127.0.0.1:"+api.address().port}}}
  });
  const frontend=createHttpServer((req,res)=>vite.middlewares(req,res,()=>{res.statusCode=404;res.end();}));
  t.after(async()=>{await close(frontend);await vite.close();});
  await listen(frontend);
  const origin="http://127.0.0.1:"+frontend.address().port;
  const send=(path,body,requestOrigin=origin)=>fetch(origin+path,{method:"POST",headers:{"Content-Type":"application/json",Origin:requestOrigin},body:JSON.stringify(body)});
  const r=await send("/api/agent",{message:"La impresora no imprime",provider:"demo"});
  assert.equal(r.status,200);
  const data=await r.json();
  assert.equal(data.incident.status,"AWAITING_USER_FEEDBACK");
  const reset=await send("/api/agent/reset",{sessionId:data.sessionId});
  assert.equal(reset.status,200);
  const legacy=await send("/api/chat",{message:"La impresora no imprime",provider:"demo"});
  assert.equal(legacy.status,200);
  const blocked=await send("/api/agent",{message:"La impresora no imprime",provider:"demo"},"https://evil.example");
  assert.equal(blocked.status,403);
  const invalidType=await fetch(origin+"/api/agent",{method:"POST",headers:{"Content-Type":"text/plain",Origin:origin},body:"{}"});
  assert.equal(invalidType.status,415);
});
