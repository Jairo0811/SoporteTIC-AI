# Demo pública en Cloudflare Workers y Pages

La versión pública es una aplicación estática educativa: el motor determinista V3 y el laboratorio V2/V3 funcionan en el navegador. No ejecuta un LLM, no requiere una API key ni un servidor Node en producción y no genera llamadas de pago a proveedores. El análisis de capturas se reserva a la instalación local. Las consultas se mantienen temporalmente en la pestaña; evita introducir información personal o credenciales. La detección de secretos tiene limitaciones y no sustituye la revisión humana.

## Compilar y probar

Desde la raíz del repositorio, con Node.js >= 22.16:

```sh
npm ci
npm test
npm run build
npm run build:public
```

El resultado público está en `apps/web/dist`. No publiques la salida de `npm run build` sin el modo público, ni el repositorio completo, ni archivos .env.

## Despliegue oficial: Cloudflare Workers

El 19 de diciembre de 2026 se publicó y verificó la aplicación en **https://soportetic-ai.jairo-1829.workers.dev** (código de la versión candidata integrada en el PR #8). La compilación pública mostró cero vulnerabilidades en la instalación de dependencias y el diagnóstico, el cierre de incidencias y el laboratorio E01 se comprobaron en la URL pública.

Configuración validada en Workers & Pages > Create application > importar repositorio Git como Worker:

| Campo | Valor |
|---|---|
| Repositorio | Jairo0811/SoporteTIC-AI |
| Rama de producción | main |
| Nombre del Worker | soportetic-ai |
| Directorio raíz | Raíz del repositorio |
| Comando de compilación | `npm run build:public` |
| Comando de despliegue | `cd apps/web && npx wrangler deploy --assets ./dist --name soportetic-ai --compatibility-date 2026-12-19` |
| Variables / secretos | Ninguno |
| Cloudflare Access | Desactivado para acceso público |
| Compilaciones de vista previa | No necesarias |

El comando explícito apunta al directorio de aplicación dentro del workspace; ejecutar `npx wrangler deploy` en la raíz provocó un error de autodetección. La segunda configuración publicó los archivos correctamente. La URL `workers.dev` y las URL de vista previa pueden quedar habilitadas por defecto si no existe configuración Wrangler explícita; los avisos no bloquearon el despliegue.

No despliegues la API Node local como Worker ni añadas las claves de Gemini a la configuración pública.

## Alternativa: Cloudflare Pages, integración con GitHub

1. En el panel Cloudflare, abre Workers & Pages y crea un proyecto Pages conectado a GitHub.
2. Selecciona este repositorio y la rama de producción `main`.
3. Framework: None; directorio raíz: raíz del repositorio; comando de compilación: `npm run build:public`; directorio de salida: `apps/web/dist`.
4. Selecciona Node 22 (>=22.16) o 24 mediante la configuración de compilación si es necesario. No configures claves ni secretos.
5. Despliega y verifica la URL HTTPS asignada por Pages.

Alternativamente, para un proyecto Pages de carga directa, sube solo el contenido de `apps/web/dist`, incluyendo `_headers`, como carpeta o ZIP. La política CSP incluida bloquea conexiones de red desde la aplicación y los encabezados deshabilitan cámara, micrófono y geolocalización. No añadas Functions que eludan estos controles.

## Verificación de la publicación

- La interfaz indica «Demo pública · sin IA externa».
- Solo existe el proveedor Demostración; el análisis de capturas está deshabilitado.
- El chat, la biblioteca, el resumen, el historial temporal y la evaluación funcionan sin solicitudes a una API.
- El laboratorio distingue el origen real de la respuesta y exige calificación humana.
- Comprueba en DevTools que no se envían consultas y que la respuesta HTTP incluye CSP.
- Las fuentes oficiales son enlaces de navegación voluntaria a sitios externos.

Gemini y otros proveedores conservan su configuración local mediante variables de entorno y el comando `npm run dev`. No copies claves a variables VITE_ ni a la compilación pública. Una ejecución local con proveedor real requiere conectividad y credenciales válidas.

Referencias oficiales:

- https://developers.cloudflare.com/workers/static-assets/get-started/
- https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
- https://developers.cloudflare.com/workers/wrangler/commands/workers/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://developers.cloudflare.com/pages/configuration/headers/
