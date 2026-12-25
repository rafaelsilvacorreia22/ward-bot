// Conversas privadas: leitura do Discord, painel e envio único aos donos.
// Usa um SQLite de verdade com a migração, no lugar do D1.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { textoDaMensagem, buscarConversa, buscarRespostas, mandarNaConversa, listarConversas, abrirConversa, pegarConversa, contarNaoLidas, enviarParaDonos, CAMPANHAS } from "../src/conversas.js";
import { paginaMensagens } from "../src/paginas.js";

const ANA = "200000000000000001", BIA = "200000000000000002", WARD = "1554155800099037184";

function banco() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE bot_state (key TEXT PRIMARY KEY, value TEXT)");
  db.prepare("INSERT INTO bot_state VALUES (?,?),(?,?)").run("aviso_dono_9", "x", "info_servidor_9", JSON.stringify({ dono: { id: ANA, nome: "Ana", usuario: "ana" } }));
  db.exec(fs.readFileSync("migracoes/0030_conversas.sql", "utf8"));
  const prepare = (sql) => {
    let args = [];
    const s = {
      bind: (...a) => ((args = a), s),
      all: async () => ({ results: db.prepare(sql).all(...args) }),
      first: async () => db.prepare(sql).get(...args) ?? null,
      run: async () => db.prepare(sql).run(...args),
    };
    return s;
  };
  return { DB: { prepare, batch: async (l) => { for (const s of l) await s.run(); } }, DISCORD_TOKEN: "x" };
}

let proximo = 1500000000000000000n;
function discord(t, { fechado = [], caixa = {} } = {}) {
  const enviadas = [];
  t.mock.method(globalThis, "fetch", async (url, o = {}) => {
    const u = new URL(url);
    const ok = (v) => new Response(JSON.stringify(v), { status: 200 });
    if (u.pathname.endsWith("/users/@me/channels")) {
      const id = JSON.parse(o.body).recipient_id;
      return ok({ id: `9${id}`, recipients: [{ id, username: "ana", global_name: "Ana" }] });
    }
    const pessoa = u.pathname.match(/channels\/9(\d+)\/messages/)[1];
    if (o.method === "POST") {
      if (fechado.includes(pessoa)) return new Response('{"code":50007}', { status: 403 });
      const corpo = JSON.parse(o.body);
      const m = { id: String(proximo++), author: { id: WARD }, timestamp: new Date().toISOString(), ...corpo };
      (caixa[pessoa] ??= []).push(m);
      enviadas.push({ pessoa, corpo });
      return ok(m);
    }
    const depois = BigInt(u.searchParams.get("after") ?? 0);
    return ok((caixa[pessoa] ?? []).filter((m) => BigInt(m.id) > depois).reverse());
  });
  const responder = (pessoa, content, extra = {}) =>
    (caixa[pessoa] ??= []).push({ id: String(proximo++), author: { id: pessoa, username: "ana", global_name: "Ana" }, content, timestamp: new Date().toISOString(), ...extra });
  return { enviadas, responder };
}

test("lê o texto de mensagem comum, embed e formato novo", () => {
  assert.equal(textoDaMensagem({ content: "oi", embeds: [{ title: "T", description: "D" }] }), "oi\nT\nD");
  assert.match(textoDaMensagem(CAMPANHAS["natal-2026"](["Poro"])), /por ter o Ward no \*\*Poro\*\*/);
});

test("resposta aparece como não lida, some ao abrir e não duplica", async (t) => {
  const env = banco();
  const d = discord(t);
  await mandarNaConversa(env, ANA, { content: "Feliz Natal" });
  d.responder(ANA, "Obrigada!");
  await buscarRespostas(env);
  await buscarConversa(env, await pegarConversa(env, ANA));
  assert.equal(await contarNaoLidas(env), 1);
  assert.equal((await listarConversas(env))[0].ultimo_texto, "Obrigada!");
  const msgs = await abrirConversa(env, ANA);
  assert.deepEqual(msgs.map((m) => [m.texto, m.do_ward]), [["Feliz Natal", 1], ["Obrigada!", 0]]);
  assert.equal(await contarNaoLidas(env), 0);
});

test("resposta que chega antes de o Ward escrever de novo não se perde", async (t) => {
  const env = banco();
  const d = discord(t);
  await buscarRespostas(env);
  d.responder(ANA, "primeira");
  await mandarNaConversa(env, ANA, { content: "segunda" });
  await buscarRespostas(env);
  assert.deepEqual((await abrirConversa(env, ANA)).map((m) => m.texto), ["primeira", "segunda"]);
});

test("cada dono recebe uma vez só, e privado fechado fica anotado", async (t) => {
  const env = banco();
  const d = discord(t, { fechado: [BIA] });
  for (const [id, s] of [[ANA, ["A", "B"]], [BIA, ["C"]]])
    await env.DB.prepare("INSERT INTO envios_donos (campanha, usuario_id, servidores) VALUES ('natal-2026', ?, ?)").bind(id, JSON.stringify(s)).run();
  assert.deepEqual(await enviarParaDonos(env), { tentadas: 2, enviadas: 1 });
  assert.deepEqual(await enviarParaDonos(env), { tentadas: 0, enviadas: 0 });
  assert.equal(d.enviadas.length, 1);
  assert.match(JSON.stringify(d.enviadas[0].corpo), /\*\*A\*\* e \*\*B\*\*/);
  assert.match((await env.DB.prepare("SELECT erro FROM envios_donos WHERE status = 'falhou'").first()).erro, /50007/);
});

test("painel escapa o que a pessoa escreveu", () => {
  const c = { usuario_id: ANA, nome: "<b>Ana", nao_lidas: 1, respostas: 1, ultimo_texto: "<img src=x>", ultima_em: "2026-12-24T12:00:00Z" };
  const html = paginaMensagens([c], ANA, [{ do_ward: 0, texto: "<script>alert(1)</script>", em: "2026-12-24T12:00:00Z", anexos: '[{"nome":"x","url":"javascript:alert(1)"}]' }]);
  assert.doesNotMatch(html, /<script>alert|<img src=x>|<b>Ana|javascript:alert/);
  assert.match(html, /&lt;script&gt;/);
});
