import { ARTICLES, categoryFor, referencesFor, normalize } from "./knowledge.mjs";
import { detectProduct, detectContradiction } from "./scope.mjs";
import { CATALOG } from "./agent-catalog.mjs";
const generic=ARTICLES.map(a=>({id:a.id,category:a.id,title:a.title,keywords:a.keywords,steps:[...a.steps],escalation:a.escalation,references:referencesFor(a),reviewStatus:"educational_not_institutionally_approved"}));
function match(message,categoryFilter){
 const norm=" "+normalize(message)+" ";
 const hits=CATALOG.filter(g=>categoryFilter(g.category)).map(g=>({g,score:Math.max(0,...g.keywords.map(k=>norm.includes(" "+normalize(k)+" ")?normalize(k).split(" ").length:0))})).filter(x=>x.score>0);
 hits.sort((a,b)=>b.score-a.score);
 return hits;
}
export function retrieveSecurityGuide(message){
 return match(message,c=>c==="seguridad")[0]?.g??null;
}
export function retrieveGuide(message,previous=null){
 const norm=" "+normalize(message)+" ",product=detectProduct(message);
 const hits=match(message,c=>c!=="seguridad");
 if(product==="teams"&&detectContradiction(message).contradictory)return CATALOG.find(g=>g.id==="teams-conflict");
 if(/\bimpresora\b/.test(norm)&&/\b(?:sin conexion|fuera de linea|offline)\b/.test(norm)&&!hits.some(x=>x.g.id==="printer-offline"))hits.push({g:CATALOG.find(g=>g.id==="printer-offline"),score:3});
 hits.sort((a,b)=>b.score-a.score);
 if(hits.length&&(!hits[1]||hits[0].score>hits[1].score)){
   const guide=hits[0].g;
   // Las comprobaciones físicas y de selección son independientes del sistema.
   if(guide.id==="printer-offline"&&/\b(?:mac|macos|macbook|imac|linux|ubuntu)\b/.test(norm))return {...guide,title:"Impresora sin conexión",references:[]};
   return guide;
 }
 if(hits.length>1&&hits[0].score===hits[1].score)return null;
 const category=categoryFor(message);
 if(!category)return previous;
 const guide=generic.find(g=>g.id===category.id);
 const explicitOutlook=product==="outlook"||/\b(?:correo|correos|email|buzon)\b/.test(norm);
 return category.id==="correo"&&!explicitOutlook?{...guide,references:[]}:guide;
}
export function queryGuides(query=""){
 const words=normalize(query).split(" ").filter(Boolean);
 return [...CATALOG,...generic].filter(g=>!words.length||words.every(w=>normalize(g.title+" "+g.keywords.join(" ")+" "+g.steps.join(" ")).includes(w)));
}
