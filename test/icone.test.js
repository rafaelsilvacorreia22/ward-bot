import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { identificacao } from "../src/paginas.js";

test("a identificação do Ward é um JSON válido e aponta para um logo que existe", () => {
  const html = identificacao();
  const dados = JSON.parse(html.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, ""));
  const ward = dados["@graph"][0];
  assert.equal(ward.name, "Ward");
  assert.ok(ward.sameAs[0].startsWith("https://discord.gg/"));
  assert.ok(existsSync("public" + new URL(ward.logo.url).pathname));
});

test("o favicon.ico é um ICO com 16, 32 e 48 px", () => {
  const ico = readFileSync("public/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1);
  assert.deepEqual([0, 1, 2].map((i) => ico[6 + 16 * i]), [16, 32, 48]);
});
