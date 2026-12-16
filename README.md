# SoporteTIC AI — Intelligent Agent Edition

**1.0.0-rc.1 · candidato a lanzamiento académico**  
Instituto Tecnológico de Las Américas (ITLA), Taller de Ingeniería en Prompts.  
Autor: Francis Jairo Matías Rosario.

Agente educativo de soporte TIC de primer nivel: diagnóstico progresivo, estado de incidencia controlado por servidor, memoria temporal, recuperación de 30 guías específicas y cinco generales, referencias complementarias y escalamiento. No opera equipos, no registra tickets institucionales ni verifica en tiempo real la disponibilidad de servicios.

## Ejecutar

Node 22.16+ y npm. En PowerShell 5.1 desde la raíz:

```powershell
npm ci
npm test
npm run build
npm run dev
```

Navegador: http://127.0.0.1:5173. API: 127.0.0.1:8787. Para servir la compilación con un solo proceso: detener dev, ejecutar `npm start` y abrir http://127.0.0.1:8787.

Si se dispone de una clave, configurar una copia privada de .env.example como .env sin sobrescribir una configuración existente. No se requieren claves para demo. No publicar .env. Los proveedores configurados pueden generar cargos. La etiqueta verificada exige respuesta real; una orientación local no se atribuye al modelo.

## Funciones

- Selector V2.1 (referencia histórica) y V3 con RISEN.
- V3 mantiene el estado en el servidor, valida la respuesta lingüística del modelo y conserva los pasos autorizados por la guía. Si el contrato o la revisión de seguridad falla, muestra respaldo local identificado; no cambia de proveedor.
- Biblioteca de 35 guías educativas, no procedimientos institucionales aprobados.
- Gemini, OpenAI, Anthropic opcionales; Copilot experimental y limitado a V2.1.
- Laboratorio visual: nueve casos fijos, dos repeticiones por configuración, revisión humana, métricas y exportación JSON. Modo demo por defecto. Los casos con secretos ficticios P01/P02 nunca salen al proveedor.
- Capturas experimentales con Gemini: PNG/JPEG, revisión y consentimiento antes de envío, reducción local de tamaño; descripción de síntomas revisable antes de crear un borrador de consulta.
- Historial temporal de estados y categorías, sin guardar contenido de chats. Borrado y límite de 30 entradas.
- Modo claro/oscuro, panel de incidencia, copia de resumen y navegación móvil.

## Validación

`npm test` ejecuta pruebas de API, seguridad, transporte simulado, catálogo, evaluación y proxy. Las pruebas no requieren claves externas. `npm run build` comprueba TypeScript y compila. GitHub Actions valida Node 22/24 y ejecuta un recorrido Chromium en modo demo. Para reproducir E2E de forma opcional: `npm install --no-save --package-lock=false --ignore-scripts playwright@1.66.0`, `npx playwright install chromium`, `npm run build`, `node evaluation/browser-smoke.mjs`. El navegador de pruebas se instala fuera de las dependencias normales del producto.

## Documentación

- [Arquitectura, seguridad, evaluación y lanzamiento](docs/CIERRE-V1.0.0.md)
- [Gobernanza y privacidad](docs/GOVERNANCE.md)
- [Auditoría](docs/AUDITORIA-V1.0.0.md)
- [Revisión complementaria](docs/REVISION-SEGURIDAD-CHATGPT.md)
- [Proveedores](docs/proveedores.md)
- [Hito 2](docs/hito-2.md)

## Alcance

El prototipo es local y educativo, sin autenticación multiusuario, sin base de datos, sin integración institucional ni garantía de seguridad absoluta. No publicar en Internet sin controles adicionales. No usar datos reales. El análisis de capturas puede equivocarse y los proveedores externos tienen sus propias políticas. La versión estable requiere verificar CI, interfaz y pruebas reales autorizadas. La comparación V2.1/V3 mide arquitecturas diferentes, no el efecto aislado de un prompt.
