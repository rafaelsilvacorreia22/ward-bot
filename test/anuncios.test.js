// Anúncios do #novidades.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ANUNCIOS } from "../src/anuncios.js";

test("anúncios cabem no limite do Discord", () => {
  for (const [id, montar] of Object.entries(ANUNCIOS)) {
    const m = montar();
    const caracteres = m.components[0].components.filter((c) => c.type === 10).reduce((n, c) => n + c.content.length, 0);
    assert.ok(caracteres > 100 && caracteres <= 4000, `${id}: ${caracteres}`);
  }
  assert.match(JSON.stringify(ANUNCIOS["spoilers-avisos-site"]()), /avisos ligar aviso:Spoilers/);
});
