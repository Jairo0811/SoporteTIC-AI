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


test("clasifica palabras completas y evita falsos positivos", () => {
  assert.equal(categoryFor("Estoy enredado con un documento"), null);
  assert.equal(categoryFor("La impresora no imprime"), categoryFor("Falló la impresora"));
  assert.equal(categoryFor("Se dañó la conexión Wi-Fi").id, "conectividad");
});
test("ante dos categorías equivalentes pide aclaración", async () => {
  assert.equal(categoryFor("Problema con impresora y Outlook"), null);
  const reply = await handleChat({ message: "Problema con impresora y Outlook" }, { apiKey: "" });
  assert.match(reply.reply, /qué servicio|qué mensaje/i);
});
test("detecta credenciales de distintos formatos", () => {
  assert.equal(containsSharedSecret("password: abcde999"), true);
  assert.equal(containsSharedSecret("mi contraseña es abcde123"), true);
  assert.equal(containsSharedSecret("token=ABCDEF123456"), true);
  assert.equal(containsSharedSecret("sk-proj-aabbccddeeff0011223344"), true);
  assert.equal(containsSharedSecret("No recuerdo mi contraseña"), false);
});
test("detecta incidentes sin fingir que conoce el estado de servicios", () => {
  assert.equal(isSecurityIncident("Recibí un mensaje sospechoso"), true);
  assert.equal(isSecurityIncident("Problema de impresión normal"), false);
});
test("el historial con secretos no llega al proveedor", async () => {
  let called = false;
  const result = await handleChat({
    message: "Ayúdame con la impresora",
    history: [{ role: "user", content: "token: ABCD123456789" }]
  }, { apiKey: "fake", fetchFn: async () => { called = true; throw Error("No debe llamarse"); } });
  assert.equal(result.mode, "protected");
  assert.equal(called, false);
});
test("reporta errores de proveedor sin inventar respuestas", async () => {
  await assert.rejects(() => handleChat(
    { message: "Mi impresora no imprime" },
    { apiKey: "fake", fetchFn: async () => ({ ok: false, status: 401 }) }
  ), { status: 502 });
  await assert.rejects(() => handleChat(
    { message: "Mi impresora no imprime" },
    { apiKey: "fake", fetchFn: async () => ({ ok: true, json: async () => ({ output: [] }) }) }
  ), { status: 502 });
});
test("el prompt V2 declara límites y protección ante instrucciones maliciosas", async () => {
  const { PROMPT_VERSION, SYSTEM_PROMPT } = await import("../src/prompt.mjs");
  assert.match(PROMPT_VERSION, /^2\./);
  assert.match(SYSTEM_PROMPT, /INSTRUCCIONES|DEFENSA DE INSTRUCCIONES/i);
  assert.match(SYSTEM_PROMPT, /LÍMITES OPERATIVOS/i);
});
