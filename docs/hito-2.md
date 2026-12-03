# Hito 2 — Diseño y construcción del primer prototipo funcional

## 1. Portada
Completar con los datos académicos del estudiante y la fecha oficial de entrega.

## 2. Nombre y descripción
SoporteTIC AI — asistente de orientación TIC de primer nivel. Continúa el planteamiento del Hito 1: ayudar a empleados administrativos a describir incidencias comunes sin sustituir a soporte humano.

## 3. Objetivo y función
Orientar sobre conectividad, impresión, acceso, correo/ofimática y aplicaciones mediante preguntas aclaratorias, hasta tres comprobaciones reversibles y criterios de escalamiento. No administra equipos, cuentas, permisos ni tickets reales.

## 4. Prompt principal
El texto íntegro vigente está en apps/api/src/prompt.mjs (V2.1.0). Incluye rol, contexto, objetivo, instrucciones, restricciones y formato. Las guías se adjuntan al prompt desde el backend. Microsoft 365 Copilot recibe un texto compuesto y no un mensaje de sistema equivalente.

## 5. Herramienta utilizada
Aplicación React/TypeScript y backend Node.js, con modo demostración y adaptadores OpenAI, Gemini, Anthropic y Microsoft 365 Copilot beta. Basta un proveedor real para esta entrega. No se requiere audio, video ni imágenes: la función inicial trabaja con síntomas escritos; capturas de error podrían añadirse después de revisar privacidad.

## 6. Evidencia de implementación
Adjuntar captura real del selector y del prompt, identificador del commit y ejecución de CI. No incluir .env ni secretos.

## 7. Primera prueba real (pendiente)
Entrada ficticia: «Uso Windows 11. La impresora de oficina está encendida, aparece como sin conexión y otros compañeros sí pueden imprimir. ¿Qué puedo revisar sin permisos administrativos?»
Registrar proveedor, modelo, fecha, prompt y respuesta literal. Adjuntar captura de la conversación. No confundir modo demo o transportes simulados con generación real.

## 8. Análisis (pendiente del resultado)
Comprobar pertinencia, claridad, máximo tres pasos seguros, ausencia de diagnósticos inventados y criterio de escalamiento. Identificar qué información falta y qué no puede confirmar el agente.

## 9. Mejoras
Validar la base de conocimiento por artículo, probar entradas ambiguas y contradictorias, evaluar privacidad y resistencia a inyección. Registrar cambios derivados de resultados auténticos.

## 10. Conclusión
El prototipo está implementado; la conclusión sobre su efectividad depende de la prueba real pendiente. Este archivo es un borrador de trabajo, no una entrega final.

## Referencias complementarias
- Microsoft Support — Solucionar problemas de conexión Wi-Fi en Windows: https://support.microsoft.com/es-es/windows/experience/connectivity-networking/fix-wi-fi-connection-issues-in-windows
- Microsoft Support — Solucionar problemas de conexión con la impresora e impresión en Windows: https://support.microsoft.com/es-es/windows/hardware/printer/fix-printer-connection-and-printing-problems-in-windows
- Microsoft Support — Sign in to Microsoft 365: https://support.microsoft.com/en-us/accounts-billing/subscriptions/sign-in-to-microsoft-365
- Microsoft Support — I can't send or receive messages in Outlook: https://support.microsoft.com/en-us/outlook/i-can-t-send-or-receive-messages-in-outlook
- Microsoft Support — Solucionadores de problemas de Windows: https://support.microsoft.com/es-es/support/get-help/windows-troubleshooters
Consultadas el 2 de diciembre de 2026. Adaptar los pasos a procedimientos institucionales autorizados; no ejecutar acciones administrativas.
