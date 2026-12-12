import { ARTICLES, categoryFor, referencesFor, normalize } from "./knowledge.mjs";
import { detectProduct } from "./scope.mjs";
// Guías educativas: adaptaciones conservadoras, no procedimientos institucionales aprobados.
// Las referencias nuevas se localizaron en Microsoft Support el 11/12/2026.
const specific=[
 {id:"teams",category:"correo",title:"Mensajería en Microsoft Teams",keywords:["teams"],steps:["Comprueba si el problema ocurre en un chat individual, grupal o canal.","Identifica si también afecta a la versión web autorizada, sin cambiar configuraciones.","Consulta si existe un aviso confirmado del área TIC sobre la interrupción."],escalation:"Si afecta a varias personas o persiste, comunica el alcance y el mensaje de error a soporte TIC.",references:referencesFor(ARTICLES.find(a=>a.id==="correo"),"teams")},
 {id:"printer-offline",category:"impresion",title:"Impresora sin conexión en Windows",keywords:["impresora sin conexion","impresora fuera de linea","impresora offline"],steps:["Comprueba el encendido y si hay alertas visibles en la impresora.","Revisa si el nombre de la impresora seleccionada coincide con el equipo autorizado.","Observa si aparecen trabajos pendientes o un estado sin conexión en Impresoras y escáneres, sin modificar colas compartidas."],escalation:"Si persiste o requiere controladores, cambios de red o permisos, contacta a soporte TIC.",source:"https://support.microsoft.com/es-es/windows/hardware/printer/troubleshooting-offline-printer-problems-in-windows"},
 {id:"ethernet",category:"conectividad",title:"Conexión Ethernet en Windows",keywords:["ethernet","cable de red"],steps:["Observa si el cable de red de tu equipo está conectado, sin manipular equipos compartidos.","Revisa el estado de conexión Ethernet en la configuración de Windows.","Comprueba una página o aplicación de uso autorizado y registra el mensaje de error."],escalation:"Si el fallo persiste o requiere modificar la red, contacta a soporte TIC.",source:"https://support.microsoft.com/es-es/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows"},
 {id:"bluetooth",category:"aplicaciones",title:"Dispositivo Bluetooth en Windows",keywords:["bluetooth"],steps:["Verifica si el periférico está encendido y tiene carga.","Observa si Windows muestra Bluetooth activado y si el periférico aparece en la lista de dispositivos.","Anota el error o estado del dispositivo sin eliminar emparejamientos institucionales."],escalation:"Si persiste o requiere cambios de controladores, contacta a soporte TIC.",source:"https://support.microsoft.com/es-es/windows/hardware/bluetooth/fix-bluetooth-problems-in-windows"},
 {id:"account-recovery",category:"acceso",title:"Recuperación de cuenta profesional o educativa",keywords:["olvide mi contrasena","contrasena olvidada","restablecer mi contrasena","cuenta bloqueada","recuperar mi cuenta"],steps:["Confirma que estás utilizando el portal institucional habitual.","Comprueba si tu institución autoriza la recuperación de autoservicio; no introduzcas claves ni códigos en este chat.","Si está habilitada, sigue únicamente las instrucciones del mecanismo oficial de recuperación indicado por tu institución."],escalation:"Si no existe recuperación autorizada, falla o sospechas compromiso de la cuenta, contacta al área TIC.",source:"https://support.microsoft.com/es-es/accounts-billing/work-school/reset-your-microsoft-work-or-school-account-password-using-security-info"},
 {id:"excel-freeze",category:"aplicaciones",title:"Excel no responde o se congela",keywords:["excel no responde","excel se congela","excel se bloquea","excel deja de funcionar","excel"],steps:["Identifica si el fallo ocurre con todos los libros o con un archivo específico no confidencial.","Anota el mensaje de error y la acción que lo produjo, sin compartir documentos.","Si Excel responde y está permitido, guarda el trabajo antes de cerrar la aplicación; no fuerces el cierre si hay datos sin guardar."],escalation:"Si se repite o requiere reparación, complementos o permisos administrativos, contacta a soporte TIC.",source:"https://support.microsoft.com/es-es/excel/excel-not-responding-hangs-freezes-or-stops-working"}
].map(g=>({...g,references:g.references??[{id:g.id,title:"Microsoft Support — "+g.title,url:g.source,kind:"complementary"}]}));
const generic=ARTICLES.map(a=>({id:a.id,category:a.id,title:a.title,keywords:a.keywords,steps:[...a.steps],escalation:a.escalation,references:referencesFor(a)}));
export function retrieveGuide(message,previous=null){
  const norm=" "+normalize(message)+" ",product=detectProduct(message);
  const hits=specific.map(g=>({g,score:g.keywords.reduce((n,k)=>n+(norm.includes(" "+normalize(k)+" ")?normalize(k).split(" ").length:0),0)})).filter(x=>x.score>0);
  // Las menciones separadas de impresora y sin conexión también identifican el síntoma.
  if(/\bimpresora\b/.test(norm)&&/\b(?:sin conexion|fuera de linea|offline)\b/.test(norm)&&!hits.some(x=>x.g.id==="printer-offline"))hits.push({g:specific.find(g=>g.id==="printer-offline"),score:3});
  hits.sort((a,b)=>b.score-a.score);
  if(hits.length&&(!hits[1]||hits[0].score>hits[1].score))return hits[0].g;
  if(hits.length>1&&hits[0].score===hits[1].score)return null;
  const category=categoryFor(message);
  if(!category)return previous;
  const guide=generic.find(g=>g.id===category.id);
  // Una mención genérica a Office u otro producto no justifica la referencia de Outlook.
  const explicitOutlook=product==="outlook"||/\b(?:correo|correos|email|buzon)\b/.test(norm);
  return category.id==="correo"&&!explicitOutlook?{...guide,references:[]}:guide;
}
export function queryGuides(query=""){
  const words=normalize(query).split(" ").filter(Boolean);
  return [...specific,...generic].filter(g=>!words.length||words.every(w=>normalize(g.title+" "+g.keywords.join(" ")+" "+g.steps.join(" ")).includes(w)));
}
