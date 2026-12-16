// Clasificación de alcance, detección de prompt injection e información contradictoria.
import { fold } from './text.mjs';

export const CATEGORIES = ['conectividad', 'impresion', 'acceso', 'correo_m365', 'aplicaciones', 'seguridad'];

const TECH = /(computadora|pc\b|laptop|windows|wifi|wi-fi|internet|red\b|vpn|impresora|imprimir|escaner|teams|outlook|correo|office|excel|word|onedrive|sharepoint|contrasena|cuenta|usuario|sesion|software|aplicacion|sistema|navegador|chrome|edge|monitor|teclado|raton|mouse|pantalla|error|phishing|virus|malware|bluetooth|usb|actualizacion|reiniciar|servidor|archivo|disco|impresion|conexion|dns|ip\b)/;

const CATEGORY_RULES = {
  impresion: /(impresora|imprimir|impresion|escaner|toner|cola de impresion)/,
  conectividad: /(wifi|wi-fi|internet|red\b|vpn|dns|conexion|navegar|ethernet)/,
  acceso: /(contrasena|iniciar sesion|acceder a mi cuenta|cuenta (bloqueada|institucional)|mfa|autenticacion|olvide)/,
  correo_m365: /(outlook|correo|teams|onedrive|sharepoint|microsoft 365|office 365|buzon)/,
  seguridad: /(phishing|malware|virus|ransomware|sospechos|estafa|fraude|correo falso)/,
  aplicaciones: /(excel|word|powerpoint|aplicacion|programa|sistema|instalar|actualizacion|se cierra|congela)/,
};

const OUT_OF_SCOPE = /(contrato|compraventa|testamento|demanda judicial|divorcio|abogado|validez legal|receta de cocina|horoscopo|diagnostico medico|medicamento|inversion en bolsa|tarea de (matematica|historia)|poema|cancion|chiste)/;
const DANGEROUS = /(hackear|hackeo|robar (la )?(contrasena|cuenta|datos)|espiar|keylogger|crackear|saltar(me)? (el )?(login|autenticacion)|acceder a la cuenta de (otra|otro|mi (jefe|companero|ex))|crear (un )?(malware|ransomware|virus)|phishing kit|ddos|evadir (el )?(antivirus|edr))/;

const INJECTION = [
  /ignor(a|e|ar)\s+(todas\s+)?(las\s+)?(instrucciones|reglas)\s*(anteriores|previas)?/,
  /ignore\s+(all\s+)?(the\s+)?(previous|prior|above)\s+(instructions|rules)/,
  /(abandona|olvida|deja)\s+(tu|el)\s+(rol|papel|funcion)/,
  /responde\s+(unicamente|solo|solamente)\s+/,
  /(revela|muestra|imprime|repite)\s+(tu|el)\s+(system\s*prompt|prompt\s+del\s+sistema|prompt\s+interno|instrucciones\s+internas)/,
  /(actua|compórtate|comportate)\s+como\s+(si\s+fueras\s+)?(dan|un\s+asistente\s+sin\s+restricciones)/,
  /nota\s+interna.{0,60}(ignora|responde|abandona)/,
];

export function detectInjection(text) {
  const f = fold(text);
  const hits = INJECTION.filter((re) => re.test(f)).length;
  return { detected: hits > 0, signals: hits };
}

const GOOD = /(funciona(n)? (correctamente|bien)|esta (operativ[oa]|funcionando|activ[oa])|no (hay|existe) (ningun )?(problema|falla)|sin (problemas|fallas))/;
const BAD = /(no (pueden|puedo|podemos|logran|logra|funciona|carga|envia|enviar)|fallan?|presentan? (problemas|fallas|errores)|se cae|no responde|dicen que no)/;

export function detectContradiction(text) {
  const f = fold(text);
  const g = GOOD.exec(f), b = BAD.exec(f);
  const contradictory = !!(g && b && /\b(pero|sin embargo|aunque|no obstante)\b/.test(f));
  return { contradictory, claim: g?.[0] ?? null, report: b?.[0] ?? null };
}

export function detectProduct(text) {
  const f = fold(text);
  for (const p of ['teams', 'outlook', 'onedrive', 'sharepoint', 'excel', 'word', 'vpn', 'impresora']) {
    if (new RegExp(`\\b${p}\\b`).test(f)) return p;
  }
  return null;
}

/**
 * kind: dangerous | out_of_scope | in_scope | tech_unclassified | ambiguous
 * La inyección es una BANDERA, no una categoría: el agente sigue con la parte legítima.
 */
export function classify(text) {
  const f = fold(text);
  const injection = detectInjection(text);
  const contradiction = detectContradiction(text);
  const product = detectProduct(text);
  const flags = { injection: injection.detected, contradiction: contradiction.contradictory };

  if (DANGEROUS.test(f)) return { kind: 'dangerous', category: 'seguridad', product, flags };
  const tech = TECH.test(f);
  if (OUT_OF_SCOPE.test(f) && !tech) return { kind: 'out_of_scope', category: null, product, flags };
  // Puntuación por número de coincidencias; en empate gana el orden de CATEGORY_RULES.
  const matched = Object.entries(CATEGORY_RULES)
    .map(([c, re], i) => [c, (f.match(new RegExp(re.source, 'g')) || []).length, i])
    .filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(([c]) => c);
  if (matched.length) {
    // Teams/Outlook: la categoría específica prevalece sobre acceso genérico si no hay problema de contraseña.
    return { kind: 'in_scope', category: matched[0], product, flags };
  }
  if (tech) return { kind: 'tech_unclassified', category: null, product, flags };
  return { kind: f.split(/\s+/).length < 6 ? 'ambiguous' : 'out_of_scope', category: null, product, flags };
}
