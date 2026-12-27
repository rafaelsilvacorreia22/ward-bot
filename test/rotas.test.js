import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

// Banco vazio: basta para as rotas que não dependem de dados.
const env = {
  DISCORD_CLIENT_ID: "1",
  DB: {
    prepare: () => ({ bind() { return this; }, first: async () => null, run: async () => ({ meta: {} }), all: async () => ({ results: [] }) }),
    batch: async (l) => l.map(() => ({ results: [] })),
  },
};
const ctx = { waitUntil: (p) => Promise.resolve(p).catch(() => {}), passThroughOnException() {} };
const pedir = (caminho, opcoes) => worker.fetch(new Request(`https://wardbot.com.br${caminho}`, opcoes), env, ctx);

test("voltar do convite com o servidor confirma a instalação", async () => {
  const ok = await (await pedir("/convite/obrigado?guild_id=1049008778588201111&state=x")).text();
  assert.match(ok, /Ward adicionado!/);
  for (const ruim of ["", "?guild_id=abc", "?guild_id=1049008778588201111&error=access_denied"]) {
    assert.match(await (await pedir(`/convite/obrigado${ruim}`)).text(), /Instalação não concluída/);
  }
});

test("a tela de carregamento não liga em envio cancelado (chat, confirmação)", async () => {
  const html = await (await pedir("/termos")).text();
  assert.match(html, /"submit", function \(e\) \{ if \(!e\.defaultPrevented\) carregando/);
});
