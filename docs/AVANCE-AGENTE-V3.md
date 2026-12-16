# Avance del agente V3 — ChatGPT

Nuevo endpoint POST /api/agent con sesiones en memoria (30 minutos, máximo 200), sin historial enviado por el cliente. POST /api/agent/reset elimina una sesión. GET /api/knowledge lista las guías educativas activas. /api/chat conserva el comportamiento histórico V2.1. Las claves quedan en backend. El proveedor no cambia dentro de la sesión. No exponer este prototipo a redes reales.

El servidor determina el estado, recupera una guía y selecciona una comprobación por turno. No declara que se realizaron comprobaciones. La resolución requiere confirmación explícita. Si hay alerta de seguridad, no continúa con el modelo. V3 usa el contrato JSON del PR #4 y RISEN; el proveedor no puede modificar los pasos ni el estado. Las respuestas inválidas generan un error, no una respuesta generativa simulada. El filtro de lenguaje sigue siendo heurístico y no garantiza seguridad semántica. El contexto mínimo se mantiene en RAM y no se persiste en disco. No almacena datos de mensajes detectados como secretos. No ingreses datos reales.

Se recuperan las guías educativas de la versión existente más una guía de Teams basada en su referencia complementaria ya incluida. No se afirma que las 30 guías candidatas estén aprobadas. Copilot queda en V2.1 por sus limitaciones de canal de sistema. Se amplía el presupuesto de salida únicamente en V3 y se propaga cancelación al transporte. Los demás proveedores requieren pruebas reales autorizadas. El cambio no sustituye la evaluación humana.

Ejecutar npm ci, npm test y npm run build. Las pruebas nuevas ejercitan contexto, resolución, seguridad, eliminación, Teams, contradicciones y transporte simulado. No modificar evidencia de Hito 2. Integración con la rama de Claude requiere revisión.
