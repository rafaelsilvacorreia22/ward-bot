import { test } from "node:test";
import assert from "node:assert/strict";
import { lerLojaEA, lojaEAAberta, noticiaDaLojaEA } from "../src/noticias.js";

const pagina = String.raw`...{\"latest\":{\"start\":\"2026-12-09\",\"end\":\"2027-01-06\",\"endExpected\":true},\"next\":\"Spring 2027\"}...`;

test("lê as datas da loja de Essências Azuis", () => {
  assert.deepEqual(lerLojaEA(pagina), { inicio: "2026-12-09", fim: "2027-01-06" });
  assert.equal(lerLojaEA("<html>nada</html>"), null);
});

test("aberta só entre o início e o fim", () => {
  const loja = { inicio: "2026-12-09", fim: "2027-01-06" };
  assert.equal(lojaEAAberta(loja, "2026-12-08"), false);
  assert.equal(lojaEAAberta(loja, "2026-12-09"), true);
  assert.equal(lojaEAAberta(loja, "2027-01-06"), true);
  assert.equal(lojaEAAberta(loja, "2027-01-07"), false);
  assert.equal(lojaEAAberta(null, "2026-12-10"), false);
});

test("vira uma notícia por edição, com a mensagem pronta", () => {
  const n = noticiaDaLojaEA({ inicio: "2026-12-09", fim: "2027-01-06" });
  assert.match(n.url, /#2026-12-09$/);
  const t = JSON.stringify(n.mensagem);
  assert.match(t, /Loja de Essências Azuis aberta/);
  assert.match(t, /2\.000 EA/);
  assert.match(t, /<t:\d+:D>/);
  assert.match(t, /Notícia não oficial/);
  assert.match(t, /anuncios\/loja-ea.png/);
});

test("usa a arte com data quando a edição tem uma", () => {
  const loja = { inicio: "2026-12-09", fim: "2027-01-06" };
  assert.match(JSON.stringify(noticiaDaLojaEA(loja, true).mensagem), /ward-bot\/main\/public\/anuncios\/loja-ea-2026-12-09\.png/);
  assert.match(JSON.stringify(noticiaDaLojaEA(loja).mensagem), /loja-ea\.png\?v=/);
});
