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

test("página inexistente tem saída, e endereço torto vai para o certo", async () => {
  const r = await pedir("/nao-existe");
  assert.equal(r.status, 404);
  assert.match(await r.text(), /Não achei essa página[\s\S]*href="\/wild-rift"/);
  for (const [de, para] of [["/build/?x=1", "/build?x=1"], ["/BUILD", "/build"], ["/favicon.ico", "/favicon.webp"], ["//outro.com/", "//outro.com"]]) {
    const v = await pedir(de);
    assert.equal(v.status, 301, de);
    assert.equal(v.headers.get("Location"), `https://wardbot.com.br${para}`);
  }
  const http = await worker.fetch(new Request("http://wardbot.com.br/termos"), env, ctx);
  assert.equal(http.headers.get("Location"), "https://wardbot.com.br/termos");
});

test("HEAD responde como a página, e as páginas não abrem dentro de outro site", async () => {
  const r = await pedir("/termos", { method: "HEAD" });
  assert.equal(r.status, 200);
  assert.equal(await r.text(), "");
  assert.match(r.headers.get("Content-Security-Policy"), /frame-ancestors 'self'/);
});
