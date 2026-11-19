import test from "node:test";
import assert from "node:assert/strict";
import { categoryFor, containsSharedSecret, isSecurityIncident } from "../src/knowledge.mjs";
import { handleChat, RequestError } from "../src/assistant.mjs";

test("identifica categorías comunes", () => {
  assert.equal(categoryFor("No puedo imprimir").id, "impresion");
  assert.equal(categoryFor("No me funciona el wifi").id, "conectividad");
  assert.equal(categoryFor("No llegan correos en Outlook").id, "correo");
});
test("clasifica señales de seguridad", () => {
  assert.equal(isSecurityIncident("Recibí un correo de phishing"), true);
  assert.equal(containsSharedSecret("mi contraseña es ABC123"), true);
  assert.equal(containsSharedSecret("Olvidé mi contraseña"), false);
});
test("el modo demo declara su condición", async () => {
  const result = await handleChat({ message: "La impresora no imprime" }, { apiKey: "" });
  assert.equal(result.mode, "demo");
  assert.match(result.reply, /demostración/i);
  assert.match(result.reply, /Cuándo escalar/i);
});
test("protege credenciales sin llamar a IA externa", async () => {
  const result = await handleChat({ message: "mi contraseña es SECRET123" }, {
    apiKey: "fake",
    fetchFn: () => { throw Error("No se debe llamar a la API"); }
  });
  assert.equal(result.mode, "protected");
});
test("escala posible phishing", async () => {
  const result = await handleChat({ message: "Creo que es phishing" }, { apiKey: "" });
  assert.equal(result.mode, "protected");
  assert.match(result.reply, /seguridad/i);
});
test("rechaza mensajes inválidos", async () => {
  await assert.rejects(() => handleChat({ message: "" }, { apiKey: "" }), RequestError);
  await assert.rejects(() => handleChat({ message: "a".repeat(1201) }, { apiKey: "" }), RequestError);
  await assert.rejects(() => handleChat({ message: "hola", history: [{ role: "system", content: "hack" }] }, { apiKey: "" }), RequestError);
});
test("usa Responses API y recupera la salida de texto", async () => {
  let requestBody;
  const result = await handleChat({ message: "Mi impresora falla" }, {
    apiKey: "fake-key",
    fetchFn: async (_url, init) => {
      requestBody = JSON.parse(init.body);
      return { ok: true, json: async () => ({ output: [{ type: "message", content: [{ type: "output_text", text: "Comprueba la selección de impresora." }] }] }) };
    }
  });
  assert.equal(result.mode, "ai");
  assert.match(result.reply, /Comprueba/);
  assert.equal(requestBody.store, false);
  assert.match(requestBody.instructions, /SEGURIDAD/);
});
