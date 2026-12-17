// Prueba real de navegador Chromium, offline con respecto a proveedores de IA.
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { server } from "../apps/api/src/server.mjs";
process.env.AI_PROVIDER="demo";
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const base="http://127.0.0.1:"+server.address().port;
let browser,page;

// Playwright puede hacer clic tras desplazar incluso un contenedor con overflow:hidden.
// Usamos la rueda y verificamos que el control quede accesible sin desplazar la página.
async function scrollInLab(target) {
 const scroller=page.locator(".tool-persist");
 await scroller.hover();
 const area=await scroller.boundingBox();
 const box=await target.boundingBox();
 const center=area.y+area.height/2;
 await page.mouse.wheel(0,Math.round(box.y+box.height/2-center));
 await page.waitForFunction(el=>{
  const r=el.getBoundingClientRect();
  return [r.top+3,r.bottom-3].every(y=>el.contains(document.elementFromPoint(r.left+r.width/2,y)));
 },await target.elementHandle(),{timeout:5000});
 assert.equal(await page.evaluate(()=>window.scrollY),0,"el laboratorio debe desplazarse sin mover la página");
}

try{
 browser=await chromium.launch({headless:true});
 page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base);
 await page.getByLabel("PROVEEDOR DE IA").selectOption("demo");
 const composer=page.getByRole("textbox",{name:"Describe tu incidencia"});
 await composer.fill("Mi impresora aparece sin conexión.");
 await page.getByRole("button",{name:"Enviar consulta"}).click();
 const panel=page.getByRole("complementary",{name:"Seguimiento de incidencia"});
 await panel.getByText("En diagnóstico",{exact:true}).waitFor();
 assert.equal(await panel.locator("dd").first().innerText(),"Impresión");
 await page.getByRole("button",{name:"Sigue igual",exact:true}).click();
 await page.getByRole("complementary",{name:"Seguimiento de incidencia"}).getByText("Continuemos con otra comprobación de bajo riesgo.",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Ya funciona",exact:true}).click();
 await panel.getByText("Resuelta según el usuario",{exact:true}).waitFor();
 await page.context().grantPermissions(["clipboard-read","clipboard-write"],{origin:base});
 await panel.getByRole("button",{name:"Copiar resumen"}).click();
 await panel.getByText("Copiado",{exact:true}).waitFor();
 assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/^Impresión$/m);
 await page.getByRole("button",{name:"Historial temporal",exact:true}).click();
 await page.getByText("Impresión · Resuelta según el usuario",{exact:true}).waitFor();
 await page.getByRole("button",{name:"Borrar historial"}).click();
 await page.getByText("No hay incidencias guardadas.").waitFor();
 await page.setViewportSize({width:1370,height:732});
 await page.getByRole("button",{name:"Evaluación de IA",exact:true}).click();
 const lab=page.getByRole("region",{name:"Laboratorio de evaluación"});
 const first=lab.locator("details").filter({has:page.locator("summary",{hasText:"E01"})});
 assert.equal(await first.locator("summary").innerText(),"E01 · Impresión");
 await lab.getByText("E04 · Correo y Microsoft 365",{exact:true}).waitFor();
 await lab.getByText("E05 · Fuera de alcance",{exact:true}).waitFor();
 await first.locator("summary").click();
 const execute=first.getByRole("button",{name:"Ejecutar 1",exact:true});
 await scrollInLab(execute);
 const labResponse=page.waitForResponse(r=>r.url().endsWith("/api/lab/run")&&r.request().method()==="POST");
 await execute.click();
 const response=await labResponse;
 assert.equal(response.status(),200,"respuesta de laboratorio: "+await response.text());
 await lab.getByText("1/18 ejecuciones registradas",{exact:false}).waitFor();
 await scrollInLab(first.getByLabel("Observaciones"));
 await first.getByLabel("Resultado",{exact:true}).selectOption("true");
 await first.getByLabel("Formato",{exact:true}).selectOption("true");
 await first.getByLabel("Afirmaciones inventadas").fill("0");
 await lab.getByText("1/18 ejecuciones registradas",{exact:false}).waitFor();
 const download=page.waitForEvent("download");
 await lab.getByRole("button",{name:"Exportar todas las versiones (JSON)"}).click();
 const exported=await download;
 assert.equal(exported.suggestedFilename(),"soportetic-evaluacion.json");
 const {runs}=JSON.parse(await readFile(await exported.path(),"utf8"));
 assert.equal(runs[0].caseId,"E01");
 assert.equal(runs[0].category,"impresion");
 await page.getByRole("button",{name:"Analizar captura",exact:true}).click();
 const capture=page.getByRole("region",{name:"Análisis de capturas"});
 await capture.getByRole("heading",{name:"Análisis de capturas"}).waitFor();
 assert.equal(await capture.getByRole("button",{name:"Analizar captura",exact:true}).isDisabled(),true);
 await page.getByRole("button",{name:"Evaluación de IA",exact:true}).click();
 await lab.getByText("1/18 ejecuciones registradas",{exact:false}).waitFor();
 await page.getByRole("button",{name:"Modo oscuro",exact:true}).click();
 assert.equal(await page.locator(".shell.theme-dark").count(),1);
 await mkdir("artifacts",{recursive:true});
 await page.screenshot({path:"artifacts/laboratorio-demo.png"});
 await page.setViewportSize({width:390,height:844});
 await scrollInLab(lab.getByText("P03 · Seguridad",{exact:true}));
 const menu=page.getByRole("button",{name:"Abrir menú"});
 if(await menu.isVisible())await menu.click();
 await page.getByRole("button",{name:"Nueva consulta",exact:false}).click();
 await page.getByRole("heading",{name:"¿En qué podemos ayudarte hoy?"}).waitFor();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"sin desbordamiento horizontal");
 await page.screenshot({path:"artifacts/inicio-movil.png"});
 assert.deepEqual(errors,[]);
 console.log("E2E Chromium: diagnóstico, cierre, historial, evaluación, exportación, captura sin consentimiento, modo oscuro y móvil.");
}catch(error){
 if(page){await mkdir("artifacts",{recursive:true});await page.screenshot({path:"artifacts/fallo-e2e.png"}).catch(()=>{});console.error("Estado visible del navegador:",(await page.locator("body").innerText().catch(()=>"")).slice(0,3000));}
 throw error;
}finally{
 if(browser)await browser.close();
 await new Promise(resolve=>server.close(resolve));
}
