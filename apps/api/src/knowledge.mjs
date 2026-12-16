import { analyzeSecrets } from "./secrets.mjs";
// Base de guías de demostración. NO constituye conocimiento institucional aprobado.
export const ARTICLES = [
  {
    id: "conectividad",
    title: "Conectividad e Internet",
    keywords: ["wifi", "wi-fi", "internet", "conexion", "conectividad", "sin red", "red", "ethernet", "router", "navegador", "vpn"],
    steps: [
      "Comprueba si el equipo muestra conexión a la red habitual.",
      "Intenta abrir una página de uso permitido para diferenciar una falla de Internet de una aplicación específica.",
      "Consulta si hay un aviso institucional confirmado sobre la interrupción."
    ],
    escalation: "Si afecta a varios empleados, persiste o exige cambios de red, contacta a soporte TIC."
  },
  {
    id: "impresion",
    title: "Impresoras e impresión",
    keywords: ["impresora", "imprimir", "imprime", "impresion", "papel", "toner", "tinta", "atasco", "cola de impresion"],
    steps: [
      "Comprueba que la impresora esté encendida y sin alertas visibles.",
      "Verifica que hayas seleccionado la impresora correcta.",
      "Anota cualquier mensaje de error, sin compartir documentos confidenciales."
    ],
    escalation: "Si hay una avería física, atasco difícil de retirar o el problema persiste, solicita ayuda."
  },
  {
    id: "acceso",
    title: "Inicio de sesión y acceso",
    keywords: ["iniciar sesion", "inicio de sesion", "sesion", "login", "acceder", "acceso", "contrasena", "autenticacion", "cuenta bloqueada", "usuario bloqueado"],
    steps: [
      "Confirma que utilizas el sitio o aplicación institucional correcto.",
      "Revisa el teclado y el bloqueo de mayúsculas, sin compartir credenciales.",
      "Utiliza solamente el procedimiento de recuperación autorizado por tu institución."
    ],
    escalation: "Si sospechas que la cuenta está comprometida o el procedimiento autorizado falla, informa a soporte o seguridad."
  },
  {
    id: "correo",
    title: "Correo y herramientas ofimáticas",
    keywords: ["correo", "correos", "email", "e-mail", "outlook", "buzon", "teams", "office", "word", "excel"],
    steps: [
      "Identifica si el problema afecta al acceso, envío, recepción o apertura de la aplicación.",
      "Comprueba si otras aplicaciones o páginas autorizadas funcionan.",
      "Consulta si existe un aviso oficial de interrupción del servicio."
    ],
    escalation: "Si es una interrupción general, utiliza solo canales alternativos confirmados y autorizados."
  },
  {
    id: "aplicaciones",
    title: "Aplicaciones y rendimiento",
    keywords: ["aplicacion", "aplicaciones", "programa", "software", "rendimiento", "lento", "lentitud", "se congela", "congelado", "bloqueo", "crash"],
    steps: [
      "Identifica la aplicación y la acción que produjo el fallo.",
      "Anota el error mostrado, evitando datos sensibles.",
      "Registra cuándo ocurrió y si vuelve a presentarse durante una operación no sensible."
    ],
    escalation: "Si se repite, interrumpe tu trabajo o necesita permisos especiales, solicita asistencia."
  }
];

export function normalize(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

export function categoryFor(message) {
  const input = " " + normalize(message) + " ";
  if (input === "  ") return null;
  const results = ARTICLES.map((article) => ({
    article,
    score: article.keywords.reduce((score, keyword) => {
      const term = normalize(keyword);
      return score + (input.includes(" " + term + " ") ? (term.includes(" ") ? 2 : 1) : 0);
    }, 0)
  })).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);

  // No adivinar si existen síntomas equivalentes de diferentes categorías.
  if (!results.length || (results[1] && results[0].score === results[1].score)) return null;
  return results[0].article;
}

export function isSecurityIncident(message) {
  const value = normalize(message);
  return /\b(?:phishing|malware|ransomware|virus|suplantacion|cuenta comprometida|cuenta hackeada|robo de cuenta|enlace sospechoso|correo sospechoso|mensaje sospechoso|fuga de datos|filtracion de datos)\b/.test(value);
}

// Detección compartida con el frontend (secrets.mjs). Distingue DESCRIBIR un problema de autenticación
// («mi contraseña es incorrecta») de DIVULGAR un secreto. Sigue siendo heurística: no detecta todas las variantes.
export function containsSharedSecret(message) {
  return analyzeSecrets(message).blocked;
}

// Referencias públicas por categoría; no son procedimientos institucionales.
export const REFERENCES = {
  "conectividad": [
    "Microsoft Support — Solucionar problemas de conexión Wi-Fi en Windows",
    "https://support.microsoft.com/es-es/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows"
  ],
  "impresion": [
    "Microsoft Support — Solucionar problemas de conexión con la impresora e impresión en Windows",
    "https://support.microsoft.com/es-es/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows"
  ],
  "acceso": [
    "Microsoft Support — Sign in to Microsoft 365",
    "https://support.microsoft.com/en-us/accounts-billing/subscriptions/sign-in-to-microsoft-365"
  ],
  "correo": [
    "Microsoft Support — I can't send or receive messages in Outlook",
    "https://support.microsoft.com/en-us/outlook/i-can-t-send-or-receive-messages-in-outlook"
  ],
  "aplicaciones": [
    "Microsoft Support — Solucionadores de problemas de Windows",
    "https://support.microsoft.com/es-es/support/get-help/windows-troubleshooters"
  ]
};
// Referencia por producto. Teams: no existe una página oficial verificada sobre "no se pueden enviar mensajes";
// se usa la más cercana de support.microsoft.com y se marca como complementaria (kind: "complementary").
export const PRODUCT_REFERENCES = {
  teams: [
    "Microsoft Support — Mis mensajes de chat no se cargan en Microsoft Teams (referencia complementaria, no específica de envío)",
    "https://support.microsoft.com/en-us/teams/troubleshooting/my-chat-messages-aren-t-loading-in-microsoft-teams"
  ]
};
export function referencesFor(category, product = null) {
  if (product && PRODUCT_REFERENCES[product]) {
    const [title, url] = PRODUCT_REFERENCES[product];
    return [{ id: product, title, url, kind: "complementary" }];
  }
  return category ? [{ id: category.id, title: REFERENCES[category.id][0], url: REFERENCES[category.id][1] }] : [];
}
