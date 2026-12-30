import test from "node:test";
import assert from "node:assert/strict";
import { landing, paginaQuemSomos } from "../src/paginas.js";
import { ALEGRIA_JS, EFEITOS_JS } from "../src/efeitos.js";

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

test("Quem somos funciona com e sem números e o script é válido", () => {
  assert.doesNotThrow(() => new Function(ALEGRIA_JS));
  assert.match(paginaQuemSomos({ alcance: { servidores: 3, membros: 10 } }), /class="sobre-numeros"/);
  const vazio = paginaQuemSomos(null);
  assert.match(vazio, /class="mascote"/);
  assert.doesNotMatch(vazio, /class="sobre-numeros"/);
});

test("Quem somos leva ao portfólio sem mostrar os apps", () => {
  const html = paginaQuemSomos(null);
  assert.doesNotMatch(html, /ROMAN|TurboFPS/);
  assert.match(html, /href="https:\/\/portfolio-rafaelcorreia\.pages\.dev\/"/);
});
