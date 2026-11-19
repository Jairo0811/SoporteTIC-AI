# SoporteTIC AI

**Asistente de orientación para incidencias tecnológicas de primer nivel**  
Proyecto académico — Taller de Ingeniería en Prompts, ITLA  
Autor: Francis Jairo Matías Rosario

> Estado: MVP académico. No reemplaza al departamento TIC, no verifica estados institucionales en tiempo real y no abre tickets ni realiza acciones sobre equipos.

## Funciones del MVP

- Chat web adaptable a computadoras y móviles.
- Guías iniciales para conectividad, impresoras, inicio de sesión, correo/ofimática y aplicaciones.
- Respuestas guiadas deterministas en modo demostración, incluso sin clave de API.
- Integración opcional con un modelo de IA mediante la Responses API de OpenAI.
- Prompt de sistema con límites, reconocimiento de incertidumbre y escalamiento.
- Validación de entrada, límites de longitud y peticiones y detección básica de secretos e incidentes de seguridad.
- Pruebas unitarias de API y validación automática en GitHub Actions.

## Tecnologías

React 19, TypeScript y Vite 7 (frontend); servidor HTTP con Node.js (backend); OpenAI Responses API (opcional). Sin base de datos en la primera versión.

## Requisitos

- Node.js 22.16 o superior (recomendado Node.js 24).
- npm.
- Clave de API únicamente si se desea probar generación con modelo de IA. El modo demo no la necesita.

## Ejecutar localmente

    git clone https://github.com/Jairo0811/SoporteTIC-AI.git
    cd SoporteTIC-AI
    npm install
    npm run dev

Abre http://localhost:5173. El frontend utiliza un proxy a la API en http://localhost:8787.

En Windows PowerShell puedes usar los mismos comandos. Para habilitar la IA real, copia el archivo .env.example a .env y configura la variable OPENAI_API_KEY. No publiques nunca el archivo .env. Reinicia el servidor tras modificarlo.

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

Cada respuesta de demostración está identificada. Si el proveedor falla, la aplicación muestra un error y no simula una respuesta generada.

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

No introduzcas contraseñas, tokens, códigos de autenticación, datos personales de terceros o documentos confidenciales. La detección de secretos es básica y no garantiza identificar todos los casos. Si se habilita el proveedor, el contenido no bloqueado se transmitirá al proveedor de IA, por lo que el MVP solo debe usarse con información ficticia o no sensible.

El historial solo se mantiene en el navegador durante la sesión y se remite al servidor para cada consulta. No se guardan conversaciones en una base de datos de esta aplicación.

Sin autenticación, auditoría y aprobación de procedimientos institucionales, este prototipo no debe utilizarse como servicio oficial de soporte. Las guías requieren revisión humana.

## Documentación

- [Hito 1 — Planteamiento del proyecto](docs/hito-1.md).
- [Responses API de OpenAI](https://platform.openai.com/docs/api-reference/responses).
- [Microsoft Support](https://support.microsoft.com/es-es).
- [Microsoft Learn — Troubleshooting](https://learn.microsoft.com/es-es/troubleshoot/).
- [NIST Publications](https://csrc.nist.gov/publications).

## Próximos pasos propuestos

Revisar las fuentes, comparar variantes del prompt con una rúbrica, probar solicitudes ambiguas y adversariales e incorporar referencias autorizadas. Todo avance posterior queda sujeto a los requisitos del docente.

**Licencia:** pendiente de decisión. No se concede licencia de uso o redistribución de terceros sin archivo LICENSE.
