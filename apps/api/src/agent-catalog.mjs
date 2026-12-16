// Catálogo educativo; no usar como política institucional.
export const CATALOG = [
  {
    "id": "wifi",
    "category": "conectividad",
    "title": "Wi-Fi no conecta",
    "keywords": [
      "no conecta al wifi",
      "wifi no conecta",
      "no aparece la red wifi",
      "no me conecta el wifi"
    ],
    "symptoms": [
      "Wi-Fi no conecta"
    ],
    "clarificationQuestion": "¿Aparece la red habitual en el equipo?",
    "steps": [
      "Observa si el adaptador Wi-Fi está habilitado.",
      "Comprueba si la red institucional habitual aparece en la lista."
    ],
    "escalation": "Si no aparece o no permite acceso, contacta a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "wifi",
        "title": "Microsoft Support — referencia complementaria para Wi-Fi no conecta",
        "url": "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "wifi-nointernet",
    "category": "conectividad",
    "title": "Wi-Fi conectado sin Internet",
    "keywords": [
      "conectada al wi fi",
      "conectado al wifi",
      "wifi sin internet",
      "no puedo navegar"
    ],
    "symptoms": [
      "Wi-Fi conectado sin Internet"
    ],
    "clarificationQuestion": "¿Ocurre en todas las páginas permitidas?",
    "steps": [
      "Confirma que el equipo está en la red habitual autorizada.",
      "Prueba otro recurso web permitido.",
      "Registra si el fallo afecta también a compañeros."
    ],
    "escalation": "Si persiste o requiere cambios de red, contacta a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "wifi-nointernet",
        "title": "Microsoft Support — referencia complementaria para Wi-Fi conectado sin Internet",
        "url": "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "wifi-intermittent",
    "category": "conectividad",
    "title": "Wi-Fi intermitente",
    "keywords": [
      "wifi intermitente",
      "wifi se desconecta",
      "wi fi se desconecta",
      "conexion intermitente"
    ],
    "symptoms": [
      "Wi-Fi intermitente"
    ],
    "clarificationQuestion": "¿En qué momentos se pierde la conexión?",
    "steps": [
      "Registra cuándo ocurre la desconexión.",
      "Observa si ocurre en distintas ubicaciones autorizadas."
    ],
    "escalation": "Si se repite, reporta patrón y alcance.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "wifi-intermittent",
        "title": "Microsoft Support — referencia complementaria para Wi-Fi intermitente",
        "url": "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "ethernet",
    "category": "conectividad",
    "title": "Conexión Ethernet en Windows",
    "keywords": [
      "ethernet",
      "cable de red"
    ],
    "symptoms": [
      "Conexión Ethernet en Windows"
    ],
    "clarificationQuestion": "¿Windows indica conexión por cable?",
    "steps": [
      "Observa si el cable de tu equipo está conectado sin manipular infraestructura compartida.",
      "Consulta el estado Ethernet en la configuración de Windows.",
      "Comprueba un recurso de uso permitido."
    ],
    "escalation": "Si persiste, deriva a TIC; no cambies switches ni puertos compartidos.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "ethernet",
        "title": "Microsoft Support — referencia complementaria para Conexión Ethernet en Windows",
        "url": "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-ethernet-connection-problems-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "network-app",
    "category": "conectividad",
    "title": "Un sitio o aplicación no conecta",
    "keywords": [
      "solo una pagina",
      "solo una aplicacion no conecta",
      "solo un sitio",
      "una pagina no carga"
    ],
    "symptoms": [
      "Un sitio o aplicación no conecta"
    ],
    "clarificationQuestion": "¿Funcionan otros recursos permitidos?",
    "steps": [
      "Prueba otro recurso autorizado.",
      "Anota el error sin incluir direcciones internas ni datos sensibles."
    ],
    "escalation": "Si persiste, soporte debe revisar el servicio específico.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "network-app",
        "title": "Microsoft Support — referencia complementaria para Un sitio o aplicación no conecta",
        "url": "https://support.microsoft.com/en-us/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "printer-offline",
    "category": "impresion",
    "title": "Impresora sin conexión en Windows",
    "keywords": [
      "impresora sin conexion",
      "impresora fuera de linea",
      "impresora offline"
    ],
    "symptoms": [
      "Impresora sin conexión en Windows"
    ],
    "clarificationQuestion": "¿Otros usuarios pueden imprimir?",
    "steps": [
      "Observa encendido y alertas visibles.",
      "Comprueba el nombre de la impresora seleccionada.",
      "Observa si hay trabajos pendientes o estado sin conexión sin modificar colas compartidas."
    ],
    "escalation": "Si persiste, contacta a TIC antes de reiniciar infraestructura.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "printer-offline",
        "title": "Microsoft Support — referencia complementaria para Impresora sin conexión en Windows",
        "url": "https://support.microsoft.com/en-us/windows/hardware/printer/troubleshooting-offline-printer-problems-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "printer-queue",
    "category": "impresion",
    "title": "Documento detenido en cola",
    "keywords": [
      "cola de impresion",
      "trabajo de impresion atascado",
      "documento en cola"
    ],
    "symptoms": [
      "Documento detenido en cola"
    ],
    "clarificationQuestion": "¿Tu propio trabajo aparece en la cola?",
    "steps": [
      "Consulta únicamente el estado de tu propio trabajo.",
      "Comprueba la impresora seleccionada."
    ],
    "escalation": "No borres trabajos de terceros ni reinicies servicios; escala si persiste.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "printer-queue",
        "title": "Microsoft Support — referencia complementaria para Documento detenido en cola",
        "url": "https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "printer-missing",
    "category": "impresion",
    "title": "Impresora no encontrada",
    "keywords": [
      "impresora no encontrada",
      "no aparece la impresora",
      "impresora no reconocida"
    ],
    "symptoms": [
      "Impresora no encontrada"
    ],
    "clarificationQuestion": "¿La impresora está disponible para otros usuarios?",
    "steps": [
      "Comprueba si está encendida.",
      "Observa la conexión habitual del equipo."
    ],
    "escalation": "Instalación de controladores o impresoras: soporte autorizado.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "printer-missing",
        "title": "Microsoft Support — referencia complementaria para Impresora no encontrada",
        "url": "https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-not-found-and-printer-not-recognized-errors-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "printer-paper",
    "category": "impresion",
    "title": "Alerta de papel o atasco",
    "keywords": [
      "atasco de papel",
      "impresora sin papel",
      "papel atascado"
    ],
    "symptoms": [
      "Alerta de papel o atasco"
    ],
    "clarificationQuestion": "¿Qué alerta visible presenta?",
    "steps": [
      "Lee la alerta sin abrir componentes internos.",
      "Observa si hay papel disponible."
    ],
    "escalation": "Atasco o avería física: personal autorizado.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "printer-paper",
        "title": "Microsoft Support — referencia complementaria para Alerta de papel o atasco",
        "url": "https://support.microsoft.com/en-us/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "bluetooth",
    "category": "impresion",
    "title": "Periférico Bluetooth no conecta",
    "keywords": [
      "bluetooth"
    ],
    "symptoms": [
      "Periférico Bluetooth no conecta"
    ],
    "clarificationQuestion": "¿El dispositivo está encendido?",
    "steps": [
      "Comprueba carga y encendido.",
      "Observa si Bluetooth está habilitado y el dispositivo aparece en Windows."
    ],
    "escalation": "Si exige emparejamiento no autorizado o controladores, escala.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "bluetooth",
        "title": "Microsoft Support — referencia complementaria para Periférico Bluetooth no conecta",
        "url": "https://support.microsoft.com/en-us/windows/hardware/bluetooth/fix-bluetooth-problems-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "password-error",
    "category": "acceso",
    "title": "Contraseña incorrecta",
    "keywords": [
      "contrasena incorrecta",
      "contrasena es incorrecta",
      "contrasena es invalida",
      "contrasena invalida"
    ],
    "symptoms": [
      "Contraseña incorrecta"
    ],
    "clarificationQuestion": "¿Estás usando el portal habitual?",
    "steps": [
      "Confirma que utilizas el portal institucional autorizado.",
      "Revisa distribución de teclado y mayúsculas sin compartir credenciales."
    ],
    "escalation": "Evita intentos repetidos. Si persiste, usa recuperación autorizada o contacta a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "password-error",
        "title": "Microsoft Support — referencia complementaria para Contraseña incorrecta",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/work-school-password-tips",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "account-recovery",
    "category": "acceso",
    "title": "Recuperación de cuenta profesional o educativa",
    "keywords": [
      "olvide mi contrasena",
      "contrasena olvidada",
      "restablecer mi contrasena",
      "recuperar mi cuenta"
    ],
    "symptoms": [
      "Recuperación de cuenta profesional o educativa"
    ],
    "clarificationQuestion": "¿Tu institución permite recuperación de autoservicio?",
    "steps": [
      "Identifica el procedimiento de recuperación oficial conocido.",
      "Si está autorizado, sigue sus instrucciones fuera del chat."
    ],
    "escalation": "Si no hay autoservicio autorizado o falla, deriva a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "account-recovery",
        "title": "Microsoft Support — referencia complementaria para Recuperación de cuenta profesional o educativa",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/reset-your-microsoft-work-or-school-account-password-using-security-info",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "account-locked",
    "category": "acceso",
    "title": "Cuenta bloqueada",
    "keywords": [
      "cuenta bloqueada",
      "usuario bloqueado",
      "cuenta deshabilitada"
    ],
    "symptoms": [
      "Cuenta bloqueada"
    ],
    "clarificationQuestion": "¿Se muestra un aviso de bloqueo?",
    "steps": [
      "Detén los intentos repetidos.",
      "Registra el mensaje de error sin identificadores privados."
    ],
    "escalation": "Contacta al administrador autorizado; no intentes eludir el bloqueo.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "account-locked",
        "title": "Microsoft Support — referencia complementaria para Cuenta bloqueada",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/work-school-password-tips",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "mfa-code",
    "category": "acceso",
    "title": "No llega el código de verificación",
    "keywords": [
      "no me llega el codigo de verificacion",
      "no llega el codigo",
      "no recibo el codigo",
      "codigo mfa"
    ],
    "symptoms": [
      "No llega el código de verificación"
    ],
    "clarificationQuestion": "¿Tienes acceso al método de verificación registrado?",
    "steps": [
      "Comprueba la conectividad del dispositivo registrado.",
      "Observa el método de verificación ofrecido sin divulgar códigos."
    ],
    "escalation": "Si no llega o perdiste el método, contacta a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "mfa-code",
        "title": "Microsoft Support — referencia complementaria para No llega el código de verificación",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/troubleshoot-verification-codes-for-a-work-or-school-account",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "authenticator",
    "category": "acceso",
    "title": "Microsoft Authenticator no funciona",
    "keywords": [
      "authenticator",
      "aplicacion de autenticacion"
    ],
    "symptoms": [
      "Microsoft Authenticator no funciona"
    ],
    "clarificationQuestion": "¿Iniciaste tú la solicitud de acceso?",
    "steps": [
      "Si no reconoces una solicitud, no la apruebes.",
      "Si iniciaste el acceso, verifica la conexión del dispositivo."
    ],
    "escalation": "Solicitudes no reconocidas: seguridad. Fallo persistente: TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "authenticator",
        "title": "Microsoft Support — referencia complementaria para Microsoft Authenticator no funciona",
        "url": "https://support.microsoft.com/en-us/authenticator/troubleshoot-problems-with-microsoft-authenticator",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "outlook-send",
    "category": "correo",
    "title": "Outlook no envía mensajes",
    "keywords": [
      "outlook no envia",
      "no puedo enviar correos",
      "correo en bandeja de salida",
      "no envia mensajes outlook"
    ],
    "symptoms": [
      "Outlook no envía mensajes"
    ],
    "clarificationQuestion": "¿El mensaje permanece en tu bandeja de salida?",
    "steps": [
      "Observa si Outlook indica desconexión.",
      "Comprueba si otra aplicación permitida tiene Internet."
    ],
    "escalation": "Si persiste, informa el error a soporte TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "outlook-send",
        "title": "Microsoft Support — referencia complementaria para Outlook no envía mensajes",
        "url": "https://support.microsoft.com/en-us/outlook/i-can-t-send-or-receive-messages-in-outlook",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "outlook-receive",
    "category": "correo",
    "title": "Outlook no recibe correo",
    "keywords": [
      "outlook no recibe",
      "no recibo correos",
      "no llegan correos",
      "no recibo mensajes"
    ],
    "symptoms": [
      "Outlook no recibe correo"
    ],
    "clarificationQuestion": "¿Afecta a todos los mensajes?",
    "steps": [
      "Comprueba si Outlook indica conexión.",
      "Revisa tus carpetas habituales sin compartir contenido."
    ],
    "escalation": "Si persiste, soporte debe verificar entrega y servicio.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "outlook-receive",
        "title": "Microsoft Support — referencia complementaria para Outlook no recibe correo",
        "url": "https://support.microsoft.com/en-us/outlook/i-can-t-send-or-receive-messages-in-outlook",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "teams",
    "category": "correo",
    "title": "Mensajería en Microsoft Teams",
    "keywords": [
      "teams"
    ],
    "symptoms": [
      "Mensajería en Microsoft Teams"
    ],
    "clarificationQuestion": "¿Falla un chat, un canal o todos?",
    "steps": [
      "Identifica si afecta un chat individual, grupal o canal.",
      "Comprueba si también afecta a la versión web autorizada.",
      "Consulta si existe un aviso confirmado de Tecnología."
    ],
    "escalation": "Si afecta a varias personas o persiste, comunica el alcance a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "teams",
        "title": "Microsoft Support — referencia complementaria para Mensajería en Microsoft Teams",
        "url": "https://support.microsoft.com/en-us/teams/troubleshooting/my-chat-messages-aren-t-loading-in-microsoft-teams",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "teams-conflict",
    "category": "correo",
    "title": "Reportes contradictorios de Teams",
    "keywords": [
      "reportes contradictorios de teams",
      "informacion contradictoria sobre teams"
    ],
    "symptoms": [
      "Reportes contradictorios de Teams"
    ],
    "clarificationQuestion": "¿Qué síntomas y alcance reportan los usuarios?",
    "steps": [
      "Registra los reportes como no confirmados.",
      "Solicita verificación del servicio mediante el canal autorizado."
    ],
    "escalation": "Escala si afecta a varios empleados; no asumas el estado del servicio.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "teams-conflict",
        "title": "Microsoft Support — referencia complementaria para Reportes contradictorios de Teams",
        "url": "https://support.microsoft.com/en-us/teams/troubleshooting/my-chat-messages-aren-t-loading-in-microsoft-teams",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "teams-reconnect",
    "category": "correo",
    "title": "Teams no reconecta",
    "keywords": [
      "teams no reconecta",
      "teams no conecta",
      "teams no se conecta",
      "teams intenta reconectar"
    ],
    "symptoms": [
      "Teams no reconecta"
    ],
    "clarificationQuestion": "¿Funcionan otros recursos autorizados?",
    "steps": [
      "Comprueba conexión habitual mediante un recurso permitido.",
      "Si Teams responde, guarda el trabajo antes de cerrarlo y abrirlo solo si es seguro."
    ],
    "escalation": "No borres caché ni modifiques políticas sin autorización.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "teams-reconnect",
        "title": "Microsoft Support — referencia complementaria para Teams no reconecta",
        "url": "https://support.microsoft.com/en-us/teams/troubleshooting/i-can-t-reconnect-to-microsoft-teams",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "excel-freeze",
    "category": "aplicaciones",
    "title": "Excel no responde o se congela",
    "keywords": [
      "excel no responde",
      "excel se congela",
      "excel se bloquea",
      "excel deja de funcionar",
      "excel congelado"
    ],
    "symptoms": [
      "Excel no responde o se congela"
    ],
    "clarificationQuestion": "¿Ocurre con todos los libros o uno específico?",
    "steps": [
      "Identifica si Excel tiene una operación en progreso.",
      "Si recupera respuesta, guarda tu trabajo."
    ],
    "escalation": "Si sigue bloqueado, consulta soporte antes de forzar cierre.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "excel-freeze",
        "title": "Microsoft Support — referencia complementaria para Excel no responde o se congela",
        "url": "https://support.microsoft.com/en-us/excel/excel-not-responding-hangs-freezes-or-stops-working",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "word-start",
    "category": "aplicaciones",
    "title": "Word falla al abrir",
    "keywords": [
      "word no abre",
      "word no inicia",
      "word no responde",
      "word se cierra"
    ],
    "symptoms": [
      "Word falla al abrir"
    ],
    "clarificationQuestion": "¿Word falla sin abrir un documento?",
    "steps": [
      "Anota el error sin contenido confidencial.",
      "Si es seguro, prueba abrir Word sin documentos privados."
    ],
    "escalation": "Reparaciones o cambios de complementos requieren soporte.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "word-start",
        "title": "Microsoft Support — referencia complementaria para Word falla al abrir",
        "url": "https://support.microsoft.com/en-us/word/how-to-troubleshoot-problems-that-occur-when-you-start-or-use-word",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "powerpoint-freeze",
    "category": "aplicaciones",
    "title": "PowerPoint no responde",
    "keywords": [
      "powerpoint no responde",
      "powerpoint se congela",
      "powerpoint se bloquea"
    ],
    "symptoms": [
      "PowerPoint no responde"
    ],
    "clarificationQuestion": "¿Hay una operación en progreso?",
    "steps": [
      "Observa si PowerPoint sigue procesando.",
      "Si recupera respuesta, guarda el trabajo."
    ],
    "escalation": "Evita forzar cierre sin valorar pérdida de trabajo; contacta a TIC.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "powerpoint-freeze",
        "title": "Microsoft Support — referencia complementaria para PowerPoint no responde",
        "url": "https://support.microsoft.com/en-us/powerpoint/powerpoint-isn-t-responding-hangs-or-freezes",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "office-crash",
    "category": "aplicaciones",
    "title": "Aplicación Office se cierra",
    "keywords": [
      "office se cierra",
      "office no abre",
      "office dejo de funcionar",
      "office se bloquea"
    ],
    "symptoms": [
      "Aplicación Office se cierra"
    ],
    "clarificationQuestion": "¿Qué aplicación y error aparecen?",
    "steps": [
      "Registra versión y error no sensibles.",
      "Si es seguro, guarda trabajo pendiente en otras ventanas antes de reabrir."
    ],
    "escalation": "Reparación o instalación de Office: soporte autorizado.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "office-crash",
        "title": "Microsoft Support — referencia complementaria para Aplicación Office se cierra",
        "url": "https://support.microsoft.com/en-us/office/lifecycle/i-get-a-stopped-working-error-when-i-start-office-applications-on-my-pc",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "pc-slow",
    "category": "aplicaciones",
    "title": "Equipo Windows lento",
    "keywords": [
      "pc lento",
      "computadora lenta",
      "equipo lento",
      "windows lento",
      "lentitud"
    ],
    "symptoms": [
      "Equipo Windows lento"
    ],
    "clarificationQuestion": "¿Desde cuándo ocurre la lentitud?",
    "steps": [
      "Identifica cuándo comenzó y qué aplicaciones estaban abiertas.",
      "Guarda el trabajo antes de cerrar aplicaciones propias que no uses."
    ],
    "escalation": "Si persiste, deriva; no modifiques servicios ni seguridad.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "pc-slow",
        "title": "Microsoft Support — referencia complementaria para Equipo Windows lento",
        "url": "https://support.microsoft.com/en-us/windows/experience/performance-optimization/tips-to-improve-pc-performance-in-windows",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "security-phishing",
    "category": "seguridad",
    "title": "Correo sospechoso de phishing",
    "keywords": [
      "phishing",
      "correo sospechoso",
      "correo falso"
    ],
    "symptoms": [
      "Correo sospechoso de phishing"
    ],
    "clarificationQuestion": null,
    "steps": [
      "No abras enlaces ni adjuntos.",
      "Reporta por el canal institucional autorizado."
    ],
    "escalation": "Remisión prioritaria a seguridad.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "security-phishing",
        "title": "Microsoft Support — referencia complementaria para Correo sospechoso de phishing",
        "url": "https://support.microsoft.com/en-us/outlook/mail/phishing-and-suspicious-behavior-in-outlook",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "security-link",
    "category": "seguridad",
    "title": "Enlace o archivo sospechoso",
    "keywords": [
      "enlace sospechoso",
      "archivo sospechoso",
      "adjunto sospechoso",
      "mensaje sospechoso"
    ],
    "symptoms": [
      "Enlace o archivo sospechoso"
    ],
    "clarificationQuestion": null,
    "steps": [
      "No vuelvas a abrir ni reenvíes el contenido.",
      "Comunica lo ocurrido mediante el canal autorizado."
    ],
    "escalation": "Escala inmediatamente si se abrió o ejecutó.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "security-link",
        "title": "Microsoft Support — referencia complementaria para Enlace o archivo sospechoso",
        "url": "https://support.microsoft.com/en-us/support/protect-yourself-from-online-scams-and-attacks",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "security-disclosure",
    "category": "seguridad",
    "title": "Posible exposición de credenciales",
    "keywords": [
      "comparti mi contrasena",
      "filtracion de credenciales",
      "exposicion de credenciales",
      "divulgue mi clave",
      "robo de cuenta"
    ],
    "symptoms": [
      "Posible exposición de credenciales"
    ],
    "clarificationQuestion": null,
    "steps": [
      "No reproduzcas la credencial.",
      "Solicita cambio o revocación por el procedimiento institucional."
    ],
    "escalation": "Derivación inmediata a seguridad.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "security-disclosure",
        "title": "Microsoft Support — referencia complementaria para Posible exposición de credenciales",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/view-your-work-or-school-account-sign-in-activity-from-my-sign-ins",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "security-signin",
    "category": "seguridad",
    "title": "Acceso o MFA no reconocido",
    "keywords": [
      "inicio de sesion no reconocido",
      "solicitud mfa no reconocida",
      "acceso no reconocido",
      "solicitud de autenticacion desconocida"
    ],
    "symptoms": [
      "Acceso o MFA no reconocido"
    ],
    "clarificationQuestion": null,
    "steps": [
      "No apruebes solicitudes desconocidas.",
      "Informa a seguridad por un canal confirmado."
    ],
    "escalation": "Atención prioritaria por seguridad.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "security-signin",
        "title": "Microsoft Support — referencia complementaria para Acceso o MFA no reconocido",
        "url": "https://support.microsoft.com/en-us/accounts-billing/work-school/view-your-work-or-school-account-sign-in-activity-from-my-sign-ins",
        "kind": "complementary"
      }
    ]
  },
  {
    "id": "security-malware",
    "category": "seguridad",
    "title": "Sospecha de malware",
    "keywords": [
      "malware",
      "ransomware",
      "virus"
    ],
    "symptoms": [
      "Sospecha de malware"
    ],
    "clarificationQuestion": null,
    "steps": [
      "Deja de interactuar con el contenido sospechoso.",
      "Contacta al equipo de seguridad."
    ],
    "escalation": "Sigue únicamente instrucciones autorizadas; no desactives antivirus.",
    "restrictions": [
      "Sin acciones administrativas ni datos confidenciales.",
      "Procedimientos institucionales tienen prioridad."
    ],
    "reviewStatus": "educational_not_institutionally_approved",
    "referenceLocatedOn": "2026-12-12",
    "references": [
      {
        "id": "security-malware",
        "title": "Microsoft Support — referencia complementaria para Sospecha de malware",
        "url": "https://support.microsoft.com/en-us/support/protect-yourself-from-online-scams-and-attacks",
        "kind": "complementary"
      }
    ]
  }
];
