// Guías educativas no oficiales. Requieren aprobación para uso institucional.
export const ARTICLES = [
  {
    id: "conectividad",
    title: "Conectividad e Internet",
    keywords: ["wifi", "wi-fi", "internet", "red", "conexion", "conectividad", "navegador"],
    steps: [
      "Comprueba si el equipo muestra conexión a la red habitual.",
      "Intenta abrir una página de uso permitido para distinguir una falla general de una aplicación específica.",
      "Consulta si existe un aviso institucional confirmado sobre una interrupción."
    ],
    escalation: "Si afecta a varios empleados, persiste o requiere modificar la configuración de red, contacta a soporte TIC."
  },
  {
    id: "impresion",
    title: "Impresoras e impresión",
    keywords: ["impresora", "imprimir", "impresion", "impresiones", "papel", "cola de impresion"],
    steps: [
      "Comprueba que la impresora esté encendida y no muestre alertas visibles.",
      "Verifica que hayas seleccionado la impresora esperada al imprimir.",
      "Anota el mensaje de error, sin compartir documentos confidenciales."
    ],
    escalation: "Si hay un fallo físico, un atasco difícil de retirar o el problema continúa, solicita ayuda."
  },
  {
    id: "acceso",
    title: "Inicio de sesión y acceso",
    keywords: ["iniciar sesion", "inicio de sesion", "sesion", "acceder", "acceso", "cuenta", "contrasena", "login"],
    steps: [
      "Confirma que accedes al sitio o aplicación institucional correcto.",
      "Revisa el teclado y el bloqueo de mayúsculas sin revelar credenciales.",
      "Utiliza únicamente el proceso de recuperación de acceso autorizado por tu institución."
    ],
    escalation: "Si sospechas que la cuenta está comprometida o el procedimiento falla, informa a soporte o seguridad."
  },
  {
    id: "correo",
    title: "Correo y herramientas ofimáticas",
    keywords: ["correo", "email", "e-mail", "outlook", "buzon", "mensaje", "office", "word", "excel", "teams"],
    steps: [
      "Identifica si el problema afecta al acceso, envío, recepción o apertura de la aplicación.",
      "Comprueba si otras aplicaciones o páginas autorizadas funcionan.",
      "Consulta si existe un aviso oficial de interrupción del servicio."
    ],
    escalation: "Si parece una interrupción general, usa únicamente un canal alternativo autorizado."
  },
  {
    id: "aplicaciones",
    title: "Aplicaciones y rendimiento",
    keywords: ["aplicacion", "programa", "sistema", "lento", "lentitud", "congela", "bloqueo", "error", "crash"],
    steps: [
      "Identifica la aplicación y la acción exacta que produjo el fallo.",
      "Anota el mensaje de error sin incluir datos sensibles.",
      "Registra cuándo ocurrió y si vuelve a presentarse durante una operación no sensible."
    ],
    escalation: "Si se repite, afecta el trabajo o necesita permisos administrativos, solicita asistencia."
  }
];

export function normalize(value) {
  return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function categoryFor(message) {
  const value = normalize(message);
  const priority = ["impresion", "correo", "acceso", "conectividad", "aplicaciones"];
  for (const id of priority) {
    const article = ARTICLES.find((item) => item.id === id);
    if (article.keywords.some((word) => value.includes(normalize(word)))) return article;
  }
  return null;
}

export function isSecurityIncident(message) {
  const value = normalize(message);
  return /phishing|malware|ransomware|virus|suplantacion|enlace sospechoso|mensaje sospechoso|robo de cuenta|cuenta comprometida|filtracion|fuga de datos|comparti mi contrasena|compartido mi contrasena/.test(value);
}

export function containsSharedSecret(message) {
  const value = normalize(message);
  return /(?:contrasena|password|clave de acceso|token|codigo de verificacion|otp)\s*(?:es|:|=)\s*\S+/i.test(value);
}
