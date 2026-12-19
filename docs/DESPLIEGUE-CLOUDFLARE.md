# Demo pública en Cloudflare Pages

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

## Cloudflare Pages, integración con GitHub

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

Referencias: https://developers.cloudflare.com/pages/configuration/build-configuration/ y https://developers.cloudflare.com/pages/configuration/headers/.
