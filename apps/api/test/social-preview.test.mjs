import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("la vista previa social es estática, coherente y enlaza una imagen pública", async () => {
  const html = await readFile(new URL("../../web/index.html", import.meta.url), "utf8");
  const meta = Object.fromEntries(
    [...html.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g)].map(
      ([, key, value]) => [key, value],
    ),
  );
  const origin = "https://soportetic-ai.jairo-1829.workers.dev/";
  assert.equal(meta["og:type"], "website");
  assert.equal(meta["og:url"], origin);
  assert.match(meta["og:title"], /SoporteTIC AI/);
  assert.match(meta["og:description"], /demo pública gratuita/);
  assert.equal(meta["og:image"], new URL("social-preview.jpg?v=2", origin).href);
  assert.equal(meta["og:image:secure_url"], meta["og:image"]);
  assert.equal(meta["og:image:type"], "image/jpeg");
  assert.equal(meta["og:image:width"], "1200");
  assert.equal(meta["og:image:height"], "630");
  assert.ok(meta["og:image:alt"]);
  assert.equal(meta["twitter:card"], "summary_large_image");
  for (const field of ["title", "description", "image", "image:alt"]) {
    assert.equal(meta["twitter:"+field], meta["og:"+field]);
  }
  const image = await readFile(new URL("../../web/public/social-preview.jpg", import.meta.url));
  assert.deepEqual([...image.subarray(0, 3)], [0xff, 0xd8, 0xff]);
  assert.ok(image.length > 0 && image.length < 300_000);
});
