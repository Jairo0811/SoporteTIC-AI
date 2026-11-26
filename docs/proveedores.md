# Configuración multiproveedor (v0.3.0)

SoporteTIC AI utiliza el mismo prompt V2 y las mismas guías educativas con todos los proveedores. Las respuestas reales requieren credenciales válidas. Las pruebas automáticas usan transportes simulados; no demuestran disponibilidad ni calidad real.

## Configuración local
Detén npm run dev, abre .env con un editor y añade las variables nuevas de .env.example sin sobrescribir claves existentes. Selecciona AI_PROVIDER=demo (recomendado inicialmente). Reinicia el servidor. El selector muestra todos los servicios y permite elegir los configurados. Cada cambio inicia una conversación nueva para no transferir el historial entre proveedores.

| Servicio | Variables |
|---|---|
| OpenAI | OPENAI_API_KEY, OPENAI_MODEL |
| Gemini | GEMINI_API_KEY, GEMINI_MODEL |
| Claude | ANTHROPIC_API_KEY, ANTHROPIC_MODEL |
| Microsoft 365 Copilot | COPILOT_SANDBOX_ENABLED, COPILOT_ACCESS_TOKEN |

Usa identificadores de modelos disponibles en la consola de tu cuenta. No se presupone acceso gratuito por disponer de una suscripción al chatbot.

## Microsoft 365 Copilot (preview)
No es GitHub Copilot ni Azure OpenAI. La API de chat de Microsoft Graph beta requiere una cuenta laboral o educativa con licencia Microsoft 365 Copilot compatible y un token de acceso delegado autorizado. No admite cuentas personales ni permisos de aplicación. La API requiere permisos amplios sobre datos de Microsoft 365; incluso con búsqueda web desactivada, puede consultar datos empresariales accesibles al usuario.

Por ello, **no uses una cuenta de trabajo real, ni información institucional, ni un token de producción**. Solo se admite un laboratorio aislado con datos ficticios y autorización del administrador, en localhost. COPILOT_SANDBOX_ENABLED debe activarse expresamente. El token delegado temporal se obtiene mediante un flujo OAuth autorizado por el laboratorio; no se implementa inicio de sesión ni renovación automática en este MVP. No compartas el token ni lo guardes en Git. La API es beta y no se admite para producción. Cada solicitud crea una conversación en Microsoft y transmite el contexto como texto, no como un mensaje de sistema; no garantiza idéntica jerarquía de instrucciones o retención que otros servicios. No se borran automáticamente las conversaciones en el proveedor.

## Documentación oficial
- OpenAI: https://developers.openai.com/api/docs/guides/migrate-to-responses
- Gemini: https://ai.google.dev/api/generate-content
- Anthropic: https://platform.claude.com/docs/en/api/messages/create
- Microsoft 365 Copilot: https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/api/ai-services/chat/overview
- Microsoft Graph chat: https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/api/ai-services/chat/copilotconversation-chat

## Evaluación
Registrar proveedor, modelo si está expuesto, versión de prompt, caso, fecha y respuesta literal. Copilot no expone un selector equivalente de modelo y usa un prompt compuesto; comparar esta diferencia expresamente. No utilizar credenciales ni datos reales en los casos. No hay fallback automático ni resultados experimentales inventados.
