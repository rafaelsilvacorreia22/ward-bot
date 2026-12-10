// Servidor de ajuda e sugestões do Ward.
import { test } from "node:test";
import assert from "node:assert/strict";
import { estruturaDoSuporte, mensagemBoasVindas, mensagemRegras } from "../src/suporte.js";

test("estrutura do servidor de suporte", () => {
  const e = estruturaDoSuporte();
  const canais = e.flatMap((g) => g.canais.map((c) => c.nome));
  assert.deepEqual(canais, ["boas-vindas", "regras", "novidades", "conquistas", "dúvidas", "bugs", "sugestões", "geral", "Bate-papo", "testes"]);
  for (const c of e.flatMap((g) => g.canais).filter((c) => c.tipo === 15)) {
    assert.ok(c.tags.length >= 2 && c.tags.length <= 20, `${c.nome} com etiquetas`);
  }
});

test("boas-vindas e regras citam os canais pelo id", () => {
  const ids = { "dúvidas": "1", bugs: "2", "sugestões": "3" };
  for (const m of [mensagemBoasVindas(ids), mensagemRegras(ids)]) {
    const t = JSON.stringify(m);
    assert.match(t, /<#1>/);
    assert.match(t, /<#2>/);
    assert.match(t, /<#3>/);
  }
});

test("área de testes: categoria só da equipe", async () => {
  const { estruturaDoSuporte } = await import("../src/suporte.js");
  const equipe = estruturaDoSuporte().find((g) => g.categoria === "🔒 Equipe");
  assert.ok(equipe?.somenteEquipe, "a categoria Equipe é fechada");
  assert.deepEqual(equipe.canais.map((c) => c.nome), ["testes"]);
});
