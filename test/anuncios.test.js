// Anúncios do #novidades.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ANUNCIOS } from "../src/anuncios.js";
import { lerNotas } from "../src/patchnotes.js";

const notas = lerNotas(readFileSync(new URL("./exemplos/notas-patch-26-22.html", import.meta.url), "utf8"));
const ajuda = { patch: async () => ({ versao: "26.22.1", notas }) };

test("anúncios cabem no limite do Discord", async () => {
  for (const [id, montar] of Object.entries(ANUNCIOS)) {
    const lista = [await montar(ajuda)].flat();
    for (const m of lista) {
      const textos = JSON.stringify(m).match(/"content":"(?:[^"\\]|\\.)*"/g) ?? [];
      const caracteres = textos.reduce((n, t) => n + t.length, 0);
      assert.ok(caracteres > 20 && caracteres <= 4000, `${id}: ${caracteres}`);
    }
  }
  assert.match(JSON.stringify(await ANUNCIOS["spoilers-avisos-site"]()), /avisos ligar aviso:Spoilers/);
});

test("anúncio dos formatos do patch: explica o padrão e traz os dois exemplos", async () => {
  const [explicacao, resumido, compacto] = await ANUNCIOS["formatos-patch"](ajuda);
  const t = JSON.stringify(explicacao);
  assert.ok(t.includes("exatamente como já estava"));
  assert.ok(t.includes("formato:Resumido"));
  assert.ok(JSON.stringify(resumido).includes("Exemplo do formato **Resumido**"));
  assert.ok(JSON.stringify(compacto).includes("Saiu o patch"));
});
