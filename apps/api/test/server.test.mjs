import test from "node:test";
import assert from "node:assert/strict";
import { server } from "../src/server.mjs";

test("API local: salud, categorías, conversación de demostración y errores", async (t) => {
  // La prueba no consume API externa ni credenciales.
  const originalKey = process.env.OPENAI_API_KEY;
  const originalProvider = process.env.AI_PROVIDER;
  process.env.AI_PROVIDER = "demo";
  delete process.env.OPENAI_API_KEY;
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    if (originalKey !== undefined) process.env.OPENAI_API_KEY = originalKey;
    if (originalProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = originalProvider;
  });
  const { port } = server.address();
  const base = "http://127.0.0.1:" + port;
  const health = await fetch(base + "/api/health");
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok", mode: "demo" });

  const providers = await fetch(base + "/api/providers");
  const providerData = await providers.json();
  assert.equal(providerData.providers.length, 5);
  assert.equal(providerData.defaultProvider, "demo");
  assert.ok(providerData.providers.every(p => !Object.hasOwn(p, "key")));
  const categories = await fetch(base + "/api/categories");
  const data = await categories.json();
  assert.equal(data.categories.length, 5);

  const query = await fetch(base + "/api/chat", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "La impresora no imprime" })
  });
  assert.equal(query.status, 200);
  assert.equal((await query.json()).mode, "demo");

  const malformed = await fetch(base + "/api/chat", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: "{invalid"
  });
  assert.equal(malformed.status, 400);

  const notFound = await fetch(base + "/api/inexistente");
  assert.equal(notFound.status, 404);
});
