# SoporteTIC AI

**Asistente de orientación para incidencias tecnológicas de primer nivel**  
Proyecto académico — Taller de Ingeniería en Prompts, ITLA  
Autor: Francis Jairo Matías Rosario

> Estado: MVP académico v0.4 (Hito 2, referencias técnicas y prompt V2.1). No reemplaza al departamento TIC, no verifica estados institucionales en tiempo real y no abre tickets ni realiza acciones sobre equipos.

## Funciones del MVP

- Chat web adaptable a computadoras y móviles.
- Guías iniciales para conectividad, impresoras, inicio de sesión, correo/ofimática y aplicaciones.
- Respuestas guiadas deterministas en modo demostración, incluso sin clave de API.
- Botón «Nueva consulta» funcional, presentación de títulos en negrita y restauración del borrador si ocurre un error.
- Integraciones opcionales con OpenAI, Gemini, Claude y Microsoft 365 Copilot (beta); selector de proveedores configurados.
- Prompt de sistema V2 con restricciones, preguntas aclaratorias, incertidumbre y escalamiento.
- Validación de entrada, límites de longitud y peticiones y detección básica de secretos e incidentes de seguridad.
- Pruebas unitarias de API y validación automática en GitHub Actions.

## Tecnologías

React 19, TypeScript y Vite 7 (frontend); servidor HTTP con Node.js (backend); APIs oficiales de OpenAI, Gemini, Anthropic y Microsoft Graph Copilot (experimental). Sin base de datos en la primera versión.

## Requisitos

- Node.js 22.16 o superior (recomendado Node.js 24).
- npm.
- Clave de API únicamente si se desea probar generación con modelo de IA. El modo demo no la necesita.

## Ejecutar localmente

    git clone https://github.com/Jairo0811/SoporteTIC-AI.git
    cd SoporteTIC-AI
    npm install
    npm run dev

Abre http://localhost:5173. El frontend utiliza un proxy a la API en http://localhost:8787. El servidor escucha únicamente en 127.0.0.1 por defecto.

En Windows PowerShell puedes usar los mismos comandos. Para habilitar la IA real, ejecuta `Copy-Item .env.example .env` y configura `OPENAI_API_KEY` en el archivo `.env`. No publiques nunca ese archivo. Reinicia el servidor tras modificarlo. Se mostrará «IA configurada (sin probar)» hasta recibir una respuesta real del modelo. Esta función requiere una clave válida y puede generar cargos por uso.

## Proveedores de IA

Consulta [la guía de configuración multiproveedor](docs/proveedores.md). Las claves solo permanecen en el backend. Cambiar de proveedor reinicia la conversación y nunca se cambia automáticamente a otro proveedor ante un error. Copilot se limita a un laboratorio aislado por los permisos de su API beta.

## Compilar y ejecutar como servicio único

    npm run build
    npm start

Abre http://localhost:8787. El servidor publica la interfaz compilada y la API en el mismo origen. Consulta /api/health para verificar el modo de funcionamiento.

## Pruebas

    npm test
    npm run build

La integración externa se prueba mediante una respuesta simulada para validar el formato de la petición, no mediante una llamada real al proveedor.

## Demostración frente a IA

| Característica | Demostración | Modelo configurado |
|---|---|---|
| Clave requerida | No | Sí |
| Tipo de respuesta | Guías predefinidas | Texto generado |
| Consumo de API | Ninguno | Según el proveedor |
| Diagnóstico directo del equipo | No | No |
| Creación de tickets | No | No |

Cada respuesta de demostración está identificada. El estado «IA configurada» no garantiza que la API funcione. Solo se mostrará «IA verificada» después de recibir una respuesta de texto del proveedor. Si el proveedor falla, la aplicación muestra un error y no simula una respuesta generada.

## Estructura

    apps/
      api/
        src/         Servidor HTTP, prompt, guías y lógica
        test/        Pruebas de seguridad y validación
      web/
        src/         Interfaz React
    docs/
      hito-1.md      Propuesta del taller
    .github/workflows/ci.yml
    .env.example

## Seguridad, privacidad y limitaciones

No introduzcas contraseñas, tokens, códigos de autenticación, datos personales de terceros o documentos confidenciales. La detección de secretos es básica y no garantiza identificar todos los casos. El navegador intenta detener consultas que parecen contener credenciales antes de enviarlas; si el servidor detecta un secreto no identificado previamente, sustituye el texto por un marcador en la conversación y lo excluye del historial futuro. Si se habilita el proveedor, el contenido no bloqueado se transmitirá al proveedor de IA, por lo que el MVP solo debe usarse con información ficticia o no sensible.

El historial solo se mantiene en el navegador durante la sesión y se remite al servidor para cada consulta. No se guardan conversaciones en una base de datos de esta aplicación.

Sin autenticación, auditoría y aprobación de procedimientos institucionales, este prototipo no debe utilizarse como servicio oficial de soporte. Las guías requieren revisión humana.

## Documentación

- [Hito 1 — Planteamiento del proyecto](docs/hito-1.md).
- [Prompt V2 — Evaluación académica y casos propuestos](docs/prompt-evaluacion-v2.md).
- [Responses API de OpenAI](https://platform.openai.com/docs/api-reference/responses).
- [Microsoft Support](https://support.microsoft.com/es-es).
- [Microsoft Learn — Troubleshooting](https://learn.microsoft.com/es-es/troubleshoot/).
- [NIST Publications](https://csrc.nist.gov/publications).

## Próximos pasos propuestos

Revisar las fuentes, comparar variantes del prompt con una rúbrica, probar solicitudes ambiguas y adversariales e incorporar referencias autorizadas. Todo avance posterior queda sujeto a los requisitos del docente.

**Licencia:** pendiente de decisión. No se concede licencia de uso o redistribución de terceros sin archivo LICENSE.

## Hito 2

[Plan de prueba y evidencia](docs/hito-2.md). Las referencias públicas por categoría son recursos complementarios, no citas comprobadas de cada afirmación generada. La evaluación real del modelo y las capturas siguen pendientes hasta su ejecución.
