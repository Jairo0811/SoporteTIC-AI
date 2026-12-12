# Continuación independiente — evaluación y proveedores
La rama de Claude permanece en 63ca563 y el commit f4c01ea mostrado en captura no está disponible. Este trabajo no requiere suscripción Claude. Se conservan los adaptadores existentes; no se eliminaron APIs. Pruebas de transporte simulado de OpenAI, Gemini y Anthropic, cancelación, aislamiento, inyección detectada y recorrido HTTP V3. No se ejecutaron llamadas externas facturables. Los contratos JSON conservan validación estricta incluso si el proveedor envuelve la salida en un bloque JSON completo.

## Ejecutar laboratorio sin costo de API
```powershell
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$v2 = Join-Path $env:TEMP ("soportetic-v2-" + $stamp + ".json")
$v3 = Join-Path $env:TEMP ("soportetic-v3-" + $stamp + ".json")
node evaluation/run-lab.mjs --out "$v2"
node evaluation/run-lab.mjs --out-v3 "$v3"
node evaluation/run-lab.mjs --review "$v2"
node evaluation/run-lab.mjs --review "$v3"
```
Cada archivo contiene 18 ejecuciones (9 casos, dos repeticiones). Las notas se completan por revisión humana; no se asignan aprobaciones automáticas. Se comparan dos arquitecturas distintas, no una modificación aislada de prompt. El modo demo no ejecuta prompts con LLM. No sustituye comparación generativa del Hito 3. Revisar los registros antes de compartir; usar únicamente casos ficticios. No fusionar main sin revisión.
