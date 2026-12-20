// Capa do vídeo: cai para a menor quando não há versão em alta.
import { test } from "node:test";
import assert from "node:assert/strict";
import { comCapa } from "../src/avisos.js";

test("vídeo sem capa em alta usa a próxima que existe", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (url) => new Response(null, { status: url.includes("maxresdefault") ? 404 : 200 });
  try {
    const v = await comCapa({ id: "gQCvSqmWQdc", titulo: "Nilah Cosmos Negro e Smolder Estrela Negra" });
    assert.equal(v.capa, "https://i.ytimg.com/vi/gQCvSqmWQdc/sddefault.jpg");
    const ja = await comCapa({ id: "x", capa: "https://exemplo/a.jpg" });
    assert.equal(ja.capa, "https://exemplo/a.jpg", "capa vinda da API fica como está");
  } finally {
    globalThis.fetch = original;
  }
});
