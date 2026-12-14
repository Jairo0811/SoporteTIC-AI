# Política de gobernanza y uso responsable

Versión candidata 1.0.0-rc.1 · Responsable del proyecto: Francis Jairo Matías Rosario · ITLA.

**Propósito:** orientación educativa de primer nivel, comprobaciones observacionales de bajo riesgo, seguimiento y escalamiento. No sustituye al soporte autorizado, ni ejecuta comandos, ni modifica equipos.

**Datos permitidos:** síntomas genéricos y casos ficticios. No introducir contraseñas, tokens, códigos, datos personales, archivos institucionales, direcciones internas o capturas que contengan información sensible. Los detectores son heurísticos: no garantizan que todo secreto sea reconocido. Un valor igual a un adjetivo puede ser indistinguible de una descripción legítima.

**Procesamiento:** consultas permitidas pueden transmitirse al proveedor elegido. El laboratorio exige autorización adicional para llamadas generativas. Las capturas solo se transmiten a Gemini después de consentimiento explícito y revisión visual; se reencodifican localmente para reducir tamaño y metadatos. El servidor no guarda imágenes. El proveedor externo puede aplicar su propia política de retención. No se promete borrado remoto.

**Retención:** sesión V3 en RAM del servidor, expira tras 30 minutos de inactividad, máximo 200 sesiones. Nueva consulta solicita borrado. Historial del navegador en RAM: categoría, estado y fecha; hasta 30 entradas, borrable. Laboratorio en RAM hasta recarga o cierre; la exportación crea un archivo local bajo control del estudiante. Revisar antes de compartir. No se guarda texto de chat en el historial. No constituye registro de incidentes.

**Supervisión:** los estados y pasos autorizados los decide el servidor. El usuario confirma resolución, verifica observaciones y revisa cada resultado de evaluación. Las alertas se escalan a personal autorizado; iniciar otra consulta no resuelve la alerta. No afirmar que el modelo realizó verificaciones externas.

**Seguridad:** protección de Host/Origin, JSON obligatorio, límites de solicitudes y tamaño, claves exclusivamente en backend, validación de contratos y filtros semánticos. No equivalen a autenticación, aislamiento multiusuario ni certificación. El proyecto no se autoriza para exposición pública ni producción institucional.

**Evaluación:** preservar evidencias auténticas; separar demo, transporte simulado, respuestas reales y respaldo local. Documentar errores, incertidumbre y cambios. Declarar asistencia de IA en la entrega académica. Revisión antes de cada nueva versión y después de incidentes.
