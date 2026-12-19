<div align="center">

<a href="https://soportetic-ai.jairo-1829.workers.dev">
  <img src="apps/web/public/social-preview.jpg" alt="SoporteTIC AI: agente de soporte tecnológico con iconos de conectividad, impresión, correo, acceso y diagnóstico" width="100%" />
</a>

# SoporteTIC AI

### Intelligent Agent Edition | Asistente educativo de orientación TIC

**Instituto Tecnológico de Las Américas (ITLA) · Taller de Ingeniería en Prompts · 2026-T4**

[![Demo pública](https://img.shields.io/badge/Demo_p%C3%BAblica-En_l%C3%ADnea-16A34A?style=for-the-badge&logo=cloudflare&logoColor=white)](https://soportetic-ai.jairo-1829.workers.dev)
[![Versión](https://img.shields.io/badge/Versi%C3%B3n-1.0.0--rc.1-2563EB?style=for-the-badge)](package.json)
[![ITLA](https://img.shields.io/badge/ITLA-Ingenier%C3%ADa_en_Prompts-0057B8?style=for-the-badge)](#-información-académica)
[![CI](https://github.com/Jairo0811/SoporteTIC-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Jairo0811/SoporteTIC-AI/actions/workflows/ci.yml)
[![Último commit](https://img.shields.io/github/last-commit/Jairo0811/SoporteTIC-AI/main)](https://github.com/Jairo0811/SoporteTIC-AI/commits/main)

<img src="https://skillicons.dev/icons?i=react,ts,vite,nodejs,js,cloudflare,github&theme=dark" alt="React, TypeScript, Vite, Node.js, JavaScript, Cloudflare y GitHub" />

**Diagnóstico guiado · Ingeniería de prompts · Seguridad y privacidad · Evaluación reproducible**

[**Probar ahora**](https://soportetic-ai.jairo-1829.workers.dev) · [Instalación local](#-instalación-local) · [Documentación](#-documentación)

</div>

---

## 🌟 Descripción

**SoporteTIC AI** es un asistente educativo de soporte tecnológico de primer nivel que guía al usuario en la identificación de incidencias comunes, propone comprobaciones de bajo riesgo, mantiene el estado de la consulta y recomienda escalar a soporte autorizado cuando corresponde.

El proyecto aplica técnicas de **ingeniería de prompts** y una arquitectura híbrida: un motor determinista controla el flujo, el estado y las reglas de seguridad; en la instalación local, un proveedor de IA generativa opcional puede mejorar la redacción dentro de un contrato validado. La demo pública utiliza exclusivamente el motor local del navegador.

No es un sistema institucional de tickets, no realiza acciones sobre equipos ni comprueba directamente el estado de servicios. Las guías constituyen orientación educativa, no procedimientos institucionales aprobados.

## 🌐 Demostración pública

**[Abrir SoporteTIC AI en Cloudflare Workers](https://soportetic-ai.jairo-1829.workers.dev)**

Publicada y verificada el **19 de diciembre de 2026**. No requiere registro, API key ni instalación, y no realiza llamadas de pago a modelos generativos.

El enlace incluye metadatos Open Graph y una [imagen de vista previa social](apps/web/public/social-preview.jpg) para aplicaciones compatibles.

<p align="center">
  <a href="https://soportetic-ai.jairo-1829.workers.dev">
    <img src="docs/images/demo-inicio.jpg" alt="Pantalla de inicio de la demo pública de SoporteTIC AI" width="100%" />
  </a>
</p>

> En la demo, las consultas permanecen temporalmente en la pestaña del navegador. El historial se limita a estados y categorías. No introduzcas contraseñas, códigos, datos personales ni información institucional.

## 🎓 Información académica

| Campo | Información |
|---|---|
| Institución | Instituto Tecnológico de Las Américas (ITLA) |
| Formación | Taller de Ingeniería en Prompts (IA Intermedio) |
| Período | **2026-T4** (octubre–diciembre de 2026) |
| Profesor | Anneugene de Jesús |
| Proyecto final | SoporteTIC AI — Intelligent Agent Edition |
| Autor | **Francis Jairo Matías Rosario** |
| Cuenta GitHub | [Jairo0811](https://github.com/Jairo0811) |

Proyecto académico independiente, desarrollado como ejercicio de aplicación práctica de IA y evolución de prompts. No representa un servicio oficial del ITLA.

## 🚀 Funcionalidades

| Módulo | Descripción |
|---|---|
| Centro de diagnóstico | Conversación guiada y cinco categorías de soporte: conectividad, impresión, inicio de sesión, correo/Office y aplicaciones. |
| Agente V3 | Recupera guías, mantiene una sesión temporal, evita repetir pasos y permite cierre por confirmación explícita. |
| V2.1 histórica | Versión de referencia para comparar el enfoque previo con la arquitectura V3. |
| Biblioteca de conocimiento | 35 guías: 30 específicas y cinco generales, con referencias complementarias autorizadas por el catálogo cuando corresponden. |
| Panel de seguimiento | Categoría, estado, resumen, hechos reportados y comprobaciones pendientes; resumen copiable. |
| Seguridad | Detección de secretos e instrucciones maliciosas conocidas, tratamiento de incidentes de seguridad y escalamiento. |
| Laboratorio de evaluación | Nueve casos fijos y dos repeticiones por configuración, revisión humana, métricas y exportación JSON. |
| Análisis de capturas | Experimental y solo en instalación local con Gemini compatible, consentimiento y revisión humana. |
| Experiencia de usuario | Tema claro/oscuro, interfaz adaptable y navegación móvil, historial temporal de hasta 30 registros con borrado. |

<p align="center">
  <img src="docs/images/demo-diagnostico.jpg" alt="Diagnóstico guiado de impresión y seguimiento del caso resuelto según el usuario" width="100%" />
</p>

## 🧠 Ingeniería de prompts y flujo del agente

El prompt V3 utiliza el marco **RISEN** (Rol, Instrucciones, Pasos, Objetivo final y Restricciones).

1. Identifica el alcance del reporte y posibles señales de seguridad.
2. Recupera una guía pertinente del catálogo y conserva los hechos autorizados.
3. Selecciona una comprobación de bajo riesgo y solicita retroalimentación.
4. En modo local con IA configurada, valida la respuesta lingüística del modelo frente a un contrato estructurado y campos protegidos. Si falla la revisión del contrato o la seguridad, utiliza orientación local identificada; no cambia silenciosamente de proveedor.
5. Mantiene el estado de la incidencia: aclaración, diagnóstico, alerta de seguridad, fuera de alcance, resolución confirmada o escalamiento.

El agente **no declara una incidencia resuelta sin confirmación del usuario**. Tampoco se atribuye a la IA una respuesta producida por el motor determinista.

## 🧪 Laboratorio de evaluación

El laboratorio compara V2.1 y V3 con **9 casos × 2 repeticiones = 18 ejecuciones por versión y proveedor**. Incluye casos de impresión, conectividad, autenticación, correo, fuera de alcance y privacidad/seguridad.

- Resultados independientes y calificación humana.
- Criterios de aprobación, formato, seguridad, privacidad, afirmaciones inventadas y consistencia.
- Exportación de datos JSON para documentar resultados.
- Los casos P01/P02 con secretos ficticios se procesan localmente, incluso al seleccionar un proveedor externo.
- La comparación evalúa dos arquitecturas; no permite atribuir todas las diferencias exclusivamente a un cambio de prompt.
- La demo pública no acredita rendimiento de un modelo generativo. Las pruebas de transporte simulado tampoco equivalen a resultados de Gemini, OpenAI o Claude reales.

<p align="center">
  <img src="docs/images/demo-laboratorio.jpg" alt="Laboratorio de evaluación, caso académico E01 y revisión humana pendiente" width="100%" />
</p>

## 🧰 Stack tecnológico

| Capa | Tecnologías |
|---|---|
| Frontend | React 19, TypeScript 5.x, Vite 7, CSS, Lucide React |
| Backend local | Node.js 22.16+ / 24, JavaScript ES Modules, API HTTP JSON |
| Motor educativo | RISEN V3, contrato JSON, reglas de seguridad, sesiones en memoria y catálogo local |
| Proveedores opcionales | Google Gemini, OpenAI, Anthropic Claude; Microsoft 365 Copilot experimental (V2.1) |
| Infraestructura pública | Cloudflare Workers Static Assets, HTTPS, compilación estática Vite en modo `public-demo` |
| Calidad | Node Test Runner, Playwright/Chromium, GitHub Actions, npm audit |
| Persistencia | Memoria temporal; sin base de datos ni cuentas multiusuario |

## 🏗️ Arquitectura

### Demo pública (Cloudflare Workers)

```text
Navegador ── HTTPS ──► Cloudflare Workers (archivos estáticos)
     │
     └─ React + TypeScript
          └─ API adaptada al navegador
               ├─ Agente V2.1 / V3
               ├─ Catálogo y reglas de seguridad
               └─ Laboratorio y sesiones temporales
```

### Instalación local (con IA opcional)

```text
Navegador (React/Vite) ──► API Node.js (localhost)
                              ├─ Orquestador V3 y contrato JSON
                              ├─ Catálogo de guías y sesiones RAM
                              ├─ Laboratorio y validaciones
                              └─ Proveedor externo autorizado, si se configura
```

El motor compartido se reutiliza en la API Node y en la compilación pública, por lo que la demo conserva el flujo educativo sin exponer las claves ni el servidor local.

<details>
<summary>Estructura del repositorio</summary>

```text
SoporteTIC-AI/
├── .github/workflows/ci.yml
├── apps/
│   ├── api/
│   │   ├── src/
│   │   │   ├── agent-v3.mjs
│   │   │   ├── prompt-v3.mjs
│   │   │   ├── v3-contract.mjs
│   │   │   ├── agent-catalog.mjs
│   │   │   ├── agent-knowledge.mjs
│   │   │   ├── providers.mjs
│   │   │   └── server.mjs
│   │   └── test/
│   └── web/
│       ├── public/
│       └── src/
│           ├── App.tsx
│           ├── Tools.tsx
│           ├── api.ts
│           └── publicDemo.mjs
├── docs/
├── evaluation/
├── .env.example
├── package.json
└── README.md
```

</details>

## 🔐 Seguridad y privacidad

- Controles de entrada y salida, detección de credenciales y prompt injection conocida, y rechazo de respuestas que alteran campos protegidos.
- Aislamiento y límites de sesiones en la API local; validación de JSON, Host y origen.
- La versión pública restringe los proveedores al modo demostrativo. Los archivos de despliegue incluyen CSP que impide conexiones mediante `fetch` a servicios externos y encabezados que deshabilitan cámara, micrófono y geolocalización.
- Las referencias externas son enlaces de navegación voluntaria; la aplicación no ejecuta procedimientos sobre el dispositivo.
- El historial y el laboratorio contienen resultados temporales; exporta las evidencias que necesites conservar.
- Las defensas son de alcance educativo, no una garantía absoluta. No utilizar datos sensibles o reales.

Consulta [Gobernanza y privacidad](docs/GOVERNANCE.md) y la [auditoría](docs/AUDITORIA-V1.0.0.md).

## ⚙️ Instalación local

**Requisitos:** Git, Node.js **22.16+** (22 o 24) y npm.

```powershell
git clone https://github.com/Jairo0811/SoporteTIC-AI.git
cd SoporteTIC-AI
npm ci
npm test
npm run build
npm run dev
```

- Frontend: http://127.0.0.1:5173/
- API local: http://127.0.0.1:8787/
- Para servir la compilación normal con un solo proceso: detener dev, ejecutar `npm start` y abrir http://127.0.0.1:8787/.

### Proveedores opcionales

La instalación funciona sin claves en modo demostración. Para probar IA generativa local, copia la plantilla **solo si aún no existe** una configuración privada:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

| Proveedor | Variables principales | Disponibilidad |
|---|---|---|
| Demostración | `AI_PROVIDER=demo` | Pública y local, sin LLM |
| Google Gemini | `AI_PROVIDER=gemini`, `GEMINI_API_KEY`, `GEMINI_MODEL` | Local, opcional |
| OpenAI | `AI_PROVIDER=openai`, `OPENAI_API_KEY`, `OPENAI_MODEL` | Local, opcional |
| Anthropic Claude | `AI_PROVIDER=anthropic`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Local, opcional |
| Microsoft 365 Copilot | `AI_PROVIDER=copilot`, `COPILOT_SANDBOX_ENABLED`, `COPILOT_ACCESS_TOKEN` | Local, experimental V2.1; cuenta de laboratorio autorizada |

Selecciona identificadores de modelo disponibles para tu cuenta. Nunca publiques `.env` ni claves en variables `VITE_`. Los proveedores configurados pueden consumir cuota o generar cargos, y requieren conectividad externa.

Consulta [Proveedores](docs/proveedores.md).

## ☁️ Despliegue

La demo oficial está desplegada en **Cloudflare Workers**. Desde el repositorio raíz:

```bash
npm ci
npm run build:public
cd apps/web
npx wrangler deploy --assets ./dist --name soportetic-ai --compatibility-date 2026-12-19
```

El despliegue requiere una cuenta y autorización propias de Cloudflare. La compilación pública queda en `apps/web/dist`, sin variables secretas. La instalación local conserva la API Node y los proveedores opcionales.

La guía incluye el comando exacto validado en Workers, así como Cloudflare Pages como alternativa: [Despliegue público](docs/DESPLIEGUE-CLOUDFLARE.md).

## ✅ Calidad y evidencia

Estado de la candidata **1.0.0-rc.1**, validada en el [PR #8](https://github.com/Jairo0811/SoporteTIC-AI/pull/8) y publicada el 19/12/2026:

| Verificación | Resultado |
|---|---|
| Pruebas automatizadas | **92/92 aprobadas** |
| Compilación normal y pública | Correctas |
| GitHub Actions | Node 22 y 24; E2E Chromium normal y público aprobados |
| Auditoría de dependencias | 0 vulnerabilidades informadas durante el despliegue |
| Cloudflare Workers | Compilación y publicación exitosas |
| Verificación pública | Inicio, diagnóstico de impresión, cierre por confirmación y ejecución de E01 |
| Proveedores reales | No se acredita una evaluación generativa completa en esta versión |

Las capturas de este README se obtuvieron de la compilación pública de la misma versión, con casos ficticios. No contienen datos reales.

Para reproducir localmente:

```bash
npm test
npm run build
npm install --no-save --package-lock=false --ignore-scripts playwright@1.66.0
npx playwright install chromium
node evaluation/browser-smoke.mjs
npm run build:public
node evaluation/public-demo-smoke.mjs
```

La última prueba verifica el flujo público bajo CSP, sin solicitudes a API ni red externa. Consulta [GitHub Actions](https://github.com/Jairo0811/SoporteTIC-AI/actions).

## 📚 Documentación

- [Despliegue público en Cloudflare](docs/DESPLIEGUE-CLOUDFLARE.md)
- [Arquitectura, seguridad, evaluación y cierre académico](docs/CIERRE-V1.0.0.md) — documento histórico de la fase RC.
- [Gobernanza y privacidad](docs/GOVERNANCE.md)
- [Auditoría](docs/AUDITORIA-V1.0.0.md)
- [Revisión de seguridad complementaria](docs/REVISION-SEGURIDAD-CHATGPT.md)
- [Proveedores de IA](docs/proveedores.md)
- [Hito 2](docs/hito-2.md)

## 📌 Estado y alcance

- **Disponible:** demo pública educativa y aplicación local configurable.
- **Pendiente para una versión estable:** evaluación autorizada con modelos reales y captura ficticia consentida; revisión humana del laboratorio.
- **Fuera de alcance:** autenticación multiusuario, gestión de tickets, control remoto de equipos, verificación de disponibilidad en vivo e integración institucional.
- No existe certificación de seguridad o accesibilidad. La publicación pública se limita a la compilación estática sin proveedores externos.

---

<div align="center">

**Desarrollado por Francis Jairo Matías Rosario (Jairo Matías)**

Proyecto académico · ITLA · Ingeniería en Prompts · 2026-T4 · República Dominicana

[GitHub](https://github.com/Jairo0811) · [Demostración pública](https://soportetic-ai.jairo-1829.workers.dev)

</div>
