// Adapter de demostración: todas las consultas y el estado permanecen en la pestaña.
import { createAgent, AgentError } from "../../api/src/agent-v3.mjs";
import { handleChat, RequestError } from "../../api/src/assistant.mjs";
import { queryGuides } from "../../api/src/agent-knowledge.mjs";
import { labCases, runLabCase } from "../../api/src/lab.mjs";
import { ARTICLES } from "../../api/src/knowledge.mjs";
const env=Object.freeze({AI_PROVIDER:"demo"});
const agent=createAgent();
const noNetwork=()=>{throw new Error("La demo pública no usa servicios externos.");};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
export async function demoRequest(path,init={}){
  const url=new URL(path,"https://demo.invalid");
  if(url.origin!=="https://demo.invalid")return json({error:"Ruta no permitida."},403);
  const method=init.method??"GET";
  const options={env,fetchFn:noNetwork,signal:init.signal};
  try{
    init.signal?.throwIfAborted();
    if(method==="GET"){
      switch(url.pathname){
        case "/api/providers":return json({defaultProvider:"demo",providers:[{id:"demo",label:"Demostración",configured:true,model:null,experimental:false}]});
        case "/api/health":return json({status:"ok",mode:"demo"});
        case "/api/categories":return json({categories:ARTICLES.map(({id,title})=>({id,title}))});
        case "/api/knowledge":return json({articles:queryGuides((url.searchParams.get("q")??"").slice(0,120)),status:"educational"});
        case "/api/lab/cases":return json({cases:labCases()});
      }
    }
    if(method==="POST"){
      if(url.pathname==="/api/capture")return json({error:"El análisis de capturas con Gemini solo está disponible en la instalación local."},403);
      if(typeof init.body!=="string"||init.body.length>65000)return json({error:"Solicitud inválida."},400);
      let body;try{body=JSON.parse(init.body);}catch{return json({error:"JSON inválido."},400);}
      if(!body||typeof body!=="object"||Array.isArray(body))return json({error:"Solicitud inválida."},400);
      if(body.provider!==undefined&&body.provider!=="demo")return json({error:"Proveedor no disponible en la demo pública."},403);
      switch(url.pathname){
        case "/api/agent/reset":agent.reset(body.sessionId);return json({ok:true});
        case "/api/agent":return json(await agent.chat({...body,provider:"demo"},options));
        case "/api/chat":return json(await handleChat({...body,provider:"demo"},options));
        case "/api/lab/run":return json(await runLabCase({...body,provider:"demo"},options));
      }
    }
    return json({error:"Endpoint no disponible."},404);
  }catch(e){if(init.signal?.aborted)throw e;return json({error:e instanceof AgentError||e instanceof RequestError?e.message:"Ocurrió un error interno."},e instanceof AgentError||e instanceof RequestError?e.status:500);}
}
