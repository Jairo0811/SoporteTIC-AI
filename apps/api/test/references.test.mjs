import test from "node:test";
import assert from "node:assert/strict";
import { handleChat } from "../src/assistant.mjs";
import { ARTICLES, referencesFor } from "../src/knowledge.mjs";
test("cada categoría tiene una referencia pública oficial",()=>{for(const a of ARTICLES){const refs=referencesFor(a);assert.equal(refs.length,1);assert.equal(new URL(refs[0].url).hostname,"support.microsoft.com");}assert.deepEqual(referencesFor(null),[]);});
test("modo demo devuelve referencias sin generar citas",async()=>{const r=await handleChat({message:"La impresora no imprime",provider:"demo"},{env:{}});assert.equal(r.mode,"demo");assert.equal(r.references[0].id,"impresion");});
