import { ARTICLES, categoryFor, referencesFor, normalize } from "./knowledge.mjs";
import { detectProduct } from "./scope.mjs";
// Conocimiento educativo ya incluido en v0.4.0; los candidatos nuevos requieren aprobación técnica.
const teams = {
  id:"teams", category:"correo", title:"Mensajería en Microsoft Teams",
  steps:["Comprueba si el problema ocurre en un chat individual, grupal o canal.",
    "Identifica si también afecta a la versión web autorizada, sin cambiar configuraciones.",
    "Consulta si existe un aviso confirmado del área TIC sobre la interrupción."],
  escalation:"Si afecta a varias personas o persiste, comunica el alcance y el mensaje de error a soporte TIC."
};
export function retrieveGuide(message, previous=null) {
  const product=detectProduct(message);
  if(product==="teams") return {...teams,references:referencesFor(ARTICLES.find(a=>a.id==="correo"),"teams")};
  const category=categoryFor(message);
  if(!category) return previous;
  // No mostrar Outlook como referencia de otro producto de Office.
  const refs=category.id==="correo" && product && product!=="outlook" ? [] : referencesFor(category,product);
  return {id:category.id,category:category.id,title:category.title,steps:[...category.steps],escalation:category.escalation,references:refs};
}
export function queryGuides(query="") {
  const guides=ARTICLES.map(a=>({id:a.id,category:a.id,title:a.title,steps:a.steps,escalation:a.escalation,references:referencesFor(a)}));
  guides.push({...teams,references:referencesFor(ARTICLES.find(a=>a.id==="correo"),"teams")});
  const words=normalize(query).split(" ").filter(Boolean);
  return guides.filter(g=>!words.length||words.every(w=>normalize(g.title+" "+g.steps.join(" ")).includes(w)));
}
