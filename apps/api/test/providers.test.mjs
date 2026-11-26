import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../src/assistant.mjs";
import { publicProviders } from "../src/providers.mjs";

const ok = data => ({ ok: true, json: async () => data });
const input = { message: "No imprime la impresora" };
const fake = "test-only-secret";
test("Gemini usa su API oficial, instrucciones y roles", async () => {
  const result = await handleChat({ ...input, provider: "gemini", history: [{ role: "user", content: "Hola" }, { role: "assistant", content: "Hola, describe el problema" }] }, {
    env: { AI_PROVIDER: "demo", GEMINI_API_KEY: fake, GEMINI_MODEL: "gemini-test" },
    fetchFn: async (url, init) => {
      assert.equal(url, "https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent");
      assert.equal(init.headers["x-goog-api-key"], fake);
      const body = JSON.parse(init.body);
      assert.match(body.systemInstruction.parts[0].text, /SoporteTIC AI/);
      assert.equal(body.contents[1].role, "model");
      return ok({ candidates: [{ content: { parts: [{ text: "Revisa la impresora." }] } }] });
    }
  });
  assert.equal(result.provider, "gemini");
  assert.equal(result.reply, "Revisa la impresora.");
});
test("Claude usa Messages API con prompt de sistema separado", async () => {
  const result = await handleChat({ ...input, provider: "anthropic" }, {
    env: { ANTHROPIC_API_KEY: fake, ANTHROPIC_MODEL: "claude-test" },
    fetchFn: async (url, init) => {
      assert.equal(url, "https://api.anthropic.com/v1/messages");
      assert.equal(init.headers["x-api-key"], fake);
      assert.equal(init.headers["anthropic-version"], "2023-06-01");
      const body = JSON.parse(init.body);
      assert.match(body.system, /SoporteTIC AI/);
      assert.equal(body.messages.at(-1).role, "user");
      return ok({ content: [{ type: "text", text: "Verifica la impresora." }] });
    }
  });
  assert.equal(result.provider, "anthropic");
  assert.equal(result.reply, "Verifica la impresora.");
});
test("Copilot crea una conversación Graph beta y devuelve solo la respuesta", async () => {
  const requests = [];
  const result = await handleChat({ ...input, provider: "copilot" }, {
    env: { COPILOT_SANDBOX_ENABLED: "true", HOST: "127.0.0.1", COPILOT_ACCESS_TOKEN: fake },
    fetchFn: async (url, init) => {
      const body = JSON.parse(init.body);
      requests.push(url);
      assert.equal(init.headers.Authorization, "Bearer " + fake);
      if (requests.length === 1) {
        assert.deepEqual(body, {});
        return ok({ id: "test-conversation" });
      }
      assert.match(body.message.text, /SoporteTIC AI/);
      assert.equal(body.contextualResources.webContext.isWebEnabled, false);
      return ok({ messages: [{ text: body.message.text }, { text: "Comprueba la impresora." }] });
    }
  });
  assert.deepEqual(requests, ["https://graph.microsoft.com/beta/copilot/conversations", "https://graph.microsoft.com/beta/copilot/conversations/test-conversation/chat"]);
  assert.equal(result.provider, "copilot");
  assert.equal(result.reply, "Comprueba la impresora.");
});
test("Copilot no se activa sin opt-in o fuera de localhost", async () => {
  for (const env of [{ COPILOT_ACCESS_TOKEN: fake }, { COPILOT_ACCESS_TOKEN: fake, COPILOT_SANDBOX_ENABLED: "true", HOST: "0.0.0.0" }]) {
    await assert.rejects(() => handleChat({ ...input, provider: "copilot" }, { env, fetchFn: () => assert.fail("No debe conectarse") }), { status: 503 });
  }
});
test("no cae a otro proveedor si el solicitado no está configurado o falla", async () => {
  await assert.rejects(() => handleChat({ ...input, provider: "gemini" }, { env: { OPENAI_API_KEY: fake }, fetchFn: () => assert.fail("No debe conectarse") }), { status: 503 });
  await assert.rejects(() => handleChat({ ...input, provider: "openai" }, { env: { OPENAI_API_KEY: fake, GEMINI_API_KEY: fake, GEMINI_MODEL: "gemini-test" }, fetchFn: async () => ({ ok: false, status: 429 }) }), { status: 502 });
});
test("el modo demo explícito no utiliza claves configuradas", async () => {
  const result = await handleChat({ ...input, provider: "demo" }, { env: { OPENAI_API_KEY: fake }, fetchFn: () => assert.fail("No debe conectarse") });
  assert.equal(result.mode, "demo");
});
test("los proveedores públicos no exponen secretos y conservan compatibilidad", () => {
  const result = publicProviders({ OPENAI_API_KEY: fake });
  assert.equal(result.defaultProvider, "openai");
  assert.equal(result.providers.length, 5);
  assert.equal(JSON.stringify(result).includes(fake), false);
});
test("valida proveedores desconocidos y aplica controles antes de transmitir", async () => {
  await assert.rejects(() => handleChat({ ...input, provider: "unknown" }, { env: {} }), { status: 400 });
  const result = await handleChat({ message: "Mi contraseña es SECRETO123", provider: "gemini" }, { env: { GEMINI_API_KEY: fake, GEMINI_MODEL: "gemini-test" }, fetchFn: () => assert.fail("No debe conectarse") });
  assert.equal(result.mode, "protected");
});
