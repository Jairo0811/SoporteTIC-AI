# Cierre del desarrollo — 1.0.0-rc.1

## Línea base
Commit c35fa03, validado por el estudiante en Windows: 79/79 pruebas, compilación 2,29 s y arranque local. Prueba funcional posterior: resumen copiado de una incidencia de impresión cerrada por confirmación del usuario tras cuatro mensajes. El resumen no permite saber si Gemini generó las respuestas intermedias. No se atribuye esta evidencia a una evaluación generativa completa.

## Fases 1–12
| Fase | Implementación | Validación |
|---|---|---|
| 1 | Correcciones y regresiones | Línea base validada |
| 2 | Orquestador y memoria temporal | Línea base validada |
| 3 | RISEN, contrato V3, respaldo local | Línea base validada |
| 4 | 35 guías y recuperación local | Línea base validada; revisión institucional no realizada |
| 5 | Proveedores opcionales | Transporte simulado; llamadas reales no acreditadas en RC |
| 6 | Interfaz y panel | Recorrido local parcial documentado |
| 7 | Laboratorio visual y exportación JSON | Nuevas pruebas y CI pendientes |
| 8 | Seguridad, privacidad, gobernanza | Auditorías previas y regresiones; riesgo residual |
| 9 | Captura Gemini experimental | Simulación de transporte; falta imagen real autorizada |
| 10 | Prueba navegador Chromium | Script y CI; resultado pendiente |
| 11 | DevOps | CI Node 22/24 y job browser; despliegue solo local |
| 12 | README, gobernanza, versión RC | Publicación estable pendiente |

## Arquitectura
Navegador React -> proxy Vite o servidor de estáticos -> API Node. /api/chat conserva V2.1; /api/agent usa V3 y sesiones RAM; /api/agent/reset elimina sesión. /api/knowledge consulta guías locales. /api/lab/cases entrega casos públicos (redacta P01/P02); /api/lab/run ejecuta caso fijo aislado; /api/capture valida y transmite una imagen consentida a Gemini. Las observaciones no se incorporan automáticamente al chat. No se añaden servicios de almacenamiento ni infraestructura externa de despliegue.

## Evaluación
Nueve casos fijos, dos repeticiones por versión y proveedor; resultados y revisión humana. P01/P02 se ejecutan localmente. Las métricas cuentan ejecuciones revisadas, no asignan aprobaciones automáticas. Guardar JSON con evidencias y capturas autorizadas. La comparación de dos arquitecturas no identifica un cambio aislado de prompt; el informe académico debe mantener ese matiz. Pruebas previas no equivalen a resultados de esta RC.

## Capturas
Modelo Gemini configurado compatible con imágenes. Límite backend 512 KiB; interfaz reencodifica JPEG a dimensión máxima 1600 px, con consentimiento y vista previa. Se comprueba formato básico y contrato de salida; no es un decodificador completo de archivos ni garantía de anonimización. El proveedor externo recibe la imagen y puede retenerla según sus términos. Fuente de API: https://ai.google.dev/gemini-api/docs/generate-content/image-understanding. La observación requiere revisión humana.

## Criterios para pasar de RC a estable
1. npm ci, npm test, npm run build y npm audit satisfactorios en la versión candidata.
2. CI Node 22/24 y E2E Chromium aprobados.
3. Validación local del laboratorio, historial, tema oscuro y móvil.
4. Al menos una respuesta real de Gemini identificada como generativa y una captura ficticia analizada con consentimiento. Si no hay cuota, documentar limitación, no inventar resultado.
5. Revisión de cambios y documentación; publicar tag/release estable solo tras confirmar lo anterior.

Sin autenticación, despliegue público ni certificación WCAG completa. No fusionar ni etiquetar automáticamente por el mero número de pruebas.
