import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, extname } from "node:path";
import { chromium } from "playwright";
const root=resolve("apps/web/dist");
const csp=(await readFile(resolve(root,"_headers"),"utf8")).split("\n").find(x=>x.trim().startsWith("Content-Security-Policy:")).trim().slice("Content-Security-Policy:".length).trim();
const server=createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,"http://localhost").pathname;
  const file=resolve(root,"."+ (pathname==="/"?"/index.html":pathname));
  if(!file.startsWith(root+"/"))throw Error();
  const bytes=await readFile(file);
  res.setHeader("Content-Security-Policy",csp);
  res.setHeader("Content-Type",({".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".jpg":"image/jpeg"})[extname(file)]??"application/octet-stream");
  res.end(bytes);
 }catch{res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const base="http://127.0.0.1:"+server.address().port;
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1370,height:732}});
 const unexpected=[],errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",route=>{const url=route.request().url();if(!url.startsWith(base+"/")||url.includes("/api/")){unexpected.push(url);return route.abort();}return route.continue();});
 // Verify that the built HTML contains the share metadata without executing scripts.
 const raw = await page.request.get(base);
 assert.equal(raw.status(),200);
 const markup = await raw.text();
 const meta = Object.fromEntries([...markup.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(([,key,value])=>[key,value]));
 assert.equal(meta["og:url"],"https://soportetic-ai.jairo-1829.workers.dev/");
 assert.equal(meta["og:image"],new URL("social-preview.jpg?v=2",meta["og:url"]).href);
 assert.equal(meta["twitter:image"],meta["og:image"]);
 const imageUrl = new URL(meta["og:image"]);
 const imagePath = imageUrl.pathname + imageUrl.search;
 const preview = await page.request.get(base+imagePath);
 assert.equal(preview.status(),200);
 assert.equal(preview.headers()["content-type"],"image/jpeg");
 assert.ok((await preview.body()).length<300_000);
 await page.goto(base);
 const dimensions = await page.evaluate(async(imagePath)=>{
  const img = new Image();
  img.src=imagePath;
  await img.decode();
  return [img.naturalWidth,img.naturalHeight];
 },imagePath);
 assert.deepEqual(dimensions,[Number(meta["og:image:width"]),Number(meta["og:image:height"])]);
 assert.deepEqual(dimensions,[1200,630]);
 await page.getByText("Demo pública · sin IA externa",{exact:true}).waitFor();
 assert.deepEqual(await page.getByLabel("PROVEEDOR DE IA").locator("option").allTextContents(),["Demostración"]);
 assert.equal(await page.getByRole("button",{name:"Analizar captura",exact:true}).isDisabled(),true);
 const composer=page.getByRole("textbox",{name:"Describe tu incidencia"});
 await composer.fill("Mi impresora aparece sin conexión.");
 await page.getByRole("button",{name:"Enviar consulta"}).click();
 const panel=page.getByRole("complementary",{name:"Seguimiento de incidencia"});
 await panel.getByText("En diagnóstico",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Ya funciona",exact:true}).click();
 await panel.getByText("Resuelta según el usuario",{exact:true}).waitFor();
 await composer.fill("Muchas gracias");await page.getByRole("button",{name:"Enviar consulta"}).click();
 await panel.getByText(/permanece resuelta/).waitFor();
 await page.getByRole("button",{name:"Evaluación de IA"}).click();
 await page.getByText("E01 · Impresión",{exact:true}).click();
 await page.getByRole("button",{name:"Ejecutar 1",exact:true}).first().click();
 await page.getByText(/1\/18 ejecuciones registradas/).waitFor();
 assert.deepEqual(unexpected,[]);assert.deepEqual(errors,[]);
 console.log("Demo pública: metadatos sociales, imagen, chat, cierre, cortesía, evaluación y CSP sin llamadas API ni red externa.");
 await page.screenshot({path:"public-demo-smoke.png"});
}finally{await browser?.close();await new Promise(r=>server.close(r));}
