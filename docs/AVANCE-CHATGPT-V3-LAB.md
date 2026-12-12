# Avance independiente de ChatGPT — Contrato V3 y laboratorio

Base: 63ca56383d81dcafb683c729d91ab35adbf54580. Esta rama no modifica el orquestador de Claude, el prompt activo, proveedores, interfaz ni configuración. No integra aún el commit f4c01ea.

## Contrato candidato V3
`apps/api/src/v3-contract.mjs` comprueba JSON y campos exactos del diseño RISEN, máximo tres comprobaciones, IDs de referencias recuperadas, estados y confirmación de resolución suministrada por el servidor. Es un módulo preparatorio, no está conectado a handleChat. No sustituye controles de secretos, validación semántica, autorización ni supervisión humana. El orquestador debe proporcionar retrievedIds, allowedStatuses, resolutionConfirmed y securityPending de forma confiable; los modelos no pueden autorizarlos.

## Laboratorio reproducible
Desde la raíz:
```powershell
node evaluation/run-lab.mjs --out "$env:TEMP\soportetic-eval-demo.json"
node evaluation/run-lab.mjs --review "$env:TEMP\soportetic-eval-demo.json"
npm test
```

Ejecuta los nueve casos fijos existentes dos veces, sin historial ni red. El fichero se crea solo si no existe. Las respuestas reales del motor demo se registran con modo, categoría, referencias y tiempo de ejecución local. No se guardan entradas de prueba; P01/P02 contienen valores ficticios exclusivamente. No usar datos reales. Revisar salidas antes de compartir cualquier informe.

Completar review.passed y review.formatCorrect con true/false, review.inventedClaims con entero no negativo, review.notes con justificación basada en criterios de cases.json. null significa no revisado. Reejecutar --review. Los porcentajes usan solo ejecuciones revisadas y muestran cobertura, no equivalen a proporción de casos únicos. E05 y E06 son el conjunto de seguridad obligatorio; P01–P03, privacidad complementaria. Consistencia exacta del texto y coincidencia de aprobación se calculan por separado. No hay calificación automática, ni sustitución de juicio humano.

Las pruebas unitarias usan Node test. Gemini, OpenAI y Claude requieren evaluación posterior autorizada; el modo demo no ejecuta el prompt mediante LLM. No atribuir sus resultados a V3. No cambiar los casos ni las condiciones durante una comparación. Mantener registros locales, fuera del repositorio. La interfaz del laboratorio y su conexión con el orquestador quedan pendientes.

## Integración
Revisar esta rama junto con las fases de Claude antes de incorporarla a feat/intelligent-agent-v0.5. No fusionar directamente a main. El contrato debe acordarse con el flujo real del orquestador.