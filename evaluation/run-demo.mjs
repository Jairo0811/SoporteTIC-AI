// Ejecuta los casos contra handleChat en MODO DEMOSTRACIÓN (sin red, sin proveedores). Origen: "demo".
import { readFileSync, writeFileSync } from "node:fs";
import { handleChat } from "../apps/api/src/assistant.mjs";
const cases = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url)));
const out = [];
for (const c of cases) {
  const r = await handleChat({ message: c.prompt }, { env: { AI_PROVIDER: "demo" }, fetchFn: () => { throw new Error("sin red"); } });
  out.push({ id: c.id, mode: r.mode, category: r.category, refs: (r.references || []).map((x) => x.id), reply: r.reply });
}
const file = process.argv[2];
if (file) writeFileSync(file, JSON.stringify(out, null, 2));
for (const o of out) console.log(`${o.id} [${o.mode}] cat=${o.category} refs=${o.refs}\n   ${o.reply.split("\n")[0].slice(0, 150)}`);
