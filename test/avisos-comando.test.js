// /avisos: o painel do site dentro do Discord.
import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFINICOES, TIPOS_AVISO } from "../src/comandos.js";

test("/avisos só aparece para quem gerencia o servidor e tem os quatro subcomandos", () => {
  const avisos = DEFINICOES.find((d) => d.name === "avisos");
  assert.ok(avisos);
  assert.equal(avisos.default_member_permissions, "32");
  assert.equal(avisos.dm_permission, false);
  assert.deepEqual(avisos.options.map((o) => o.name), ["ligar", "desligar", "postar", "ver"]);
  const escolhas = avisos.options[0].options[0].choices.map((c) => c.name);
  assert.deepEqual(escolhas, ["Patch", "Notícias", "Promoções", "Skins novas", "Vídeos", "Spoilers", "Wild Rift · Notícias", "Wild Rift · Patch", "Wild Rift · Vídeos", "Wild Rift · Skins novas", "Wild Rift · Novidades"]);
});

test("cada aviso aponta para colunas que existem na configuração", () => {
  const colunas = ["patch", "news", "sale", "skins", "youtube", "pbe", "wildrift", "wrpatch", "wrvideos", "wrskins", "wrsocial"];
  assert.deepEqual(Object.values(TIPOS_AVISO).map((t) => t.coluna), colunas);
});
