import test from "node:test";
import assert from "node:assert/strict";
import { landing } from "../src/paginas.js";
import { EFEITOS_JS } from "../src/efeitos.js";

test("o script dos efeitos é JavaScript válido", () => {
  assert.doesNotThrow(() => new Function(EFEITOS_JS));
  assert.match(EFEITOS_JS, /\\D/); // a barra da expressão regular não se perdeu
});

test("o celular da capa mostra o patch real e some sem dados", () => {
  const html = landing("1", { patch: "16.24.1", promocoes: [{ img: "Lux", skinId: 99001, nome: "x", desconto: 50 }] });
  assert.match(html, /class="subida" aria-hidden="true"/);
  assert.match(html, /Patch 26\.24/);
  assert.doesNotMatch(landing("1", {}), /class="subida"/);
});
